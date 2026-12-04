const cheerio = require('cheerio');

class ImageExtractor {
    static normalizeHttpsUrl(value, baseUrl = null) {
        if (!value || typeof value !== 'string') return null;

        try {
            const url = baseUrl ? new URL(value.trim(), baseUrl) : new URL(value.trim());
            if (url.protocol === 'http:') url.protocol = 'https:';
            if (url.protocol !== 'https:') return null;
            return url.href;
        } catch (error) {
            return null;
        }
    }

    /**
     * Confirma que a URL HTTPS responde com um formato seguro e comum em email.
     * Alguns servidores rejeitam HEAD, então tentamos um GET com Range em seguida.
     */
    static async isValidImageUrl(url) {
        const imageUrl = this.normalizeHttpsUrl(url);
        if (!imageUrl) return false;

        const supportedTypes = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);
        const checkResponse = async (method) => {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3500);
            try {
                const response = await fetch(imageUrl, {
                    method,
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                        'Accept': 'image/jpeg,image/png,image/gif,image/webp,*/*;q=0.8',
                        ...(method === 'GET' ? { Range: 'bytes=0-0' } : {})
                    },
                    signal: controller.signal
                });

                let finalProtocol = null;
                try {
                    finalProtocol = new URL(response.url || imageUrl).protocol;
                } catch (error) {
                    finalProtocol = null;
                }
                const contentType = String(response.headers.get('content-type') || '')
                    .split(';')[0]
                    .trim()
                    .toLowerCase();
                const valid = response.ok && finalProtocol === 'https:' && supportedTypes.has(contentType);

                if (response.body) {
                    await response.body.cancel().catch(() => {});
                }

                return valid;
            } catch (error) {
                return false;
            } finally {
                clearTimeout(timeoutId);
            }
        };

        try {
            if (await checkResponse('HEAD')) return true;
            return await checkResponse('GET');
        } catch (err) {
            console.error(`[IMAGE_EXTRACTOR] ⚠️ Imagem indisponível ou incompatível: ${imageUrl}`);
            return false;
        }
    }

    /**
     * Procura a imagem principal do artigo em metadados, JSON-LD e no corpo
     * editorial. A ordem favorece imagens declaradas especificamente para o artigo.
     */
    static async extractPageImageCandidates(articleUrl) {
        const safeArticleUrl = this.normalizeHttpsUrl(articleUrl);
        if (!safeArticleUrl) return [];

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);
        try {
            const response = await fetch(safeArticleUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8'
                },
                signal: controller.signal
            });
            if (!response.ok) return [];

            const html = await response.text();
            const $ = cheerio.load(html);
            const pageUrl = this.normalizeHttpsUrl(response.url || safeArticleUrl) || safeArticleUrl;
            const candidates = [];
            const addCandidate = value => {
                const normalized = this.normalizeHttpsUrl(value, pageUrl);
                if (normalized && !candidates.includes(normalized)) candidates.push(normalized);
            };
            const addImageValue = value => {
                if (typeof value === 'string') {
                    addCandidate(value);
                } else if (Array.isArray(value)) {
                    value.forEach(addImageValue);
                } else if (value && typeof value === 'object') {
                    addCandidate(value.url || value.contentUrl || value['@id']);
                }
            };

            $('meta[property="og:image"], meta[property="og:image:secure_url"], meta[property="og:image:url"]').each((_, element) => {
                addCandidate($(element).attr('content'));
            });

            $('script[type="application/ld+json"]').each((_, element) => {
                try {
                    const parsed = JSON.parse($(element).contents().text());
                    const visit = value => {
                        if (Array.isArray(value)) {
                            value.forEach(visit);
                            return;
                        }
                        if (!value || typeof value !== 'object') return;
                        const types = Array.isArray(value['@type']) ? value['@type'] : [value['@type']];
                        if (types.some(type => /article|blogposting|reportagenewsarticle/i.test(String(type || '')))) {
                            addImageValue(value.image);
                            addImageValue(value.thumbnailUrl);
                            addImageValue(value.thumbnail);
                        }
                        if (value['@graph']) visit(value['@graph']);
                        if (value.mainEntity) visit(value.mainEntity);
                    };
                    visit(parsed);
                } catch (error) {
                    // Um JSON-LD malformado não impede as outras formas de extração.
                }
            });

            $('meta[name="twitter:image"], meta[name="twitter:image:src"]').each((_, element) => {
                addCandidate($(element).attr('content'));
            });
            $('link[rel~="image_src"]').each((_, element) => {
                addCandidate($(element).attr('href'));
            });

            const parseSrcSet = value => String(value || '').split(',')
                .map(entry => {
                    const [url, descriptor] = entry.trim().split(/\s+/);
                    const size = Number.parseFloat(descriptor) || 0;
                    return { url, size };
                })
                .filter(entry => entry.url)
                .sort((a, b) => b.size - a.size)
                .forEach(entry => addCandidate(entry.url));

            $('article picture source, main picture source, figure picture source').each((_, element) => {
                parseSrcSet($(element).attr('data-srcset') || $(element).attr('srcset'));
            });

            $('article img, main article img, main img, figure img').each((_, element) => {
                const image = $(element);
                const hint = [image.attr('alt'), image.attr('class'), image.attr('src'), image.attr('data-src')]
                    .filter(Boolean).join(' ');
                if (/logo|avatar|icon|sprite|placeholder|advert|tracking|pixel|badge|newsletter/i.test(hint)) return;

                parseSrcSet(image.attr('data-srcset') || image.attr('data-lazy-srcset') || image.attr('srcset'));
                addCandidate(image.attr('data-src') || image.attr('data-lazy-src') || image.attr('data-original-src') || image.attr('data-original') || image.attr('src'));
            });

            return candidates;
        } catch (err) {
            console.error(`[IMAGE_EXTRACTOR] ⚠️ Erro ao extrair imagem da página ${safeArticleUrl}:`, err.message);
            return [];
        } finally {
            clearTimeout(timeoutId);
        }
    }

    static async extractOgImage(articleUrl) {
        return (await this.extractPageImageCandidates(articleUrl))[0] || null;
    }

    /**
     * Tenta obter a melhor imagem possível seguindo a ordem de fallback:
     * 1. Valida a thumbnail original (da API/RSS)
     * 2. Procura Open Graph, JSON-LD, Twitter cards e imagens do conteúdo
     * 3. Omite a imagem quando não há uma alternativa válida.
     */
    static async getBestThumbnail(originalThumbnail, articleUrl) {
        console.log(`[IMAGE_EXTRACTOR] 🔍 Analisando imagem para: ${articleUrl}`);

        // 1. Tenta a thumbnail original
        const normalizedThumbnail = this.normalizeHttpsUrl(originalThumbnail, articleUrl);
        if (normalizedThumbnail) {
            const isValid = await this.isValidImageUrl(normalizedThumbnail);
            if (isValid) {
                console.log(`[IMAGE_EXTRACTOR] ✅ Usando thumbnail original (Brave/RSS)`);
                return normalizedThumbnail;
            }
        }

        // 2. Fallback: extrai a imagem principal da própria página do artigo.
        console.log(`[IMAGE_EXTRACTOR] 🔄 Thumbnail original quebrada/vazia. Procurando imagem na página do artigo...`);
        const pageImages = await this.extractPageImageCandidates(articleUrl);
        for (const pageImage of pageImages) {
            if (await this.isValidImageUrl(pageImage)) {
                console.log(`[IMAGE_EXTRACTOR] ✅ Usando imagem extraída da página (${pageImage})`);
                return pageImage;
            }
        }

        // Não persiste placeholder relativo: a etapa de envio tentará recuperar a imagem novamente.
        console.log(`[IMAGE_EXTRACTOR] ⚠️ Nenhuma imagem válida encontrada na coleta.`);
        return null;
    }
}

module.exports = ImageExtractor;
