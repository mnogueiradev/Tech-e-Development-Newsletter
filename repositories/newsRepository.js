const { isLegacyNews, legacyNewsSql, isMissingDiscoveryTable } = require('../services/editorial/legacyNewsPolicy');
const { isTechnologyNews } = require('../services/technologyNewsFilter');
const { deduplicateNews } = require('../services/discovery/newsDeduplicator');

class NewsRepository {
    constructor(pool) {
        this.pool = pool;
    }

    async findByLinkOrHash(link, hash) {
        try {
            const [rows] = await this.pool.execute(
                'SELECT id FROM news_v2 WHERE original_link = ? OR content_hash = ?',
                [link, hash || null] // If hash is undefined, fallback to null
            );
            return rows.length > 0;
        } catch (error) {
            console.error('[NewsRepo] Erro ao buscar por link ou hash:', error);
            throw error;
        }
    }

    async create(newsData) {
        try {
            await this.pool.execute(
                `INSERT INTO news_v2 (
                    source_id, title, slug, description, full_content, original_link,
                    category, tags, main_image, author, language, publication_date,
                    status, score, content_hash, metadata
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    newsData.source_id,
                    newsData.title,
                    newsData.slug || null,
                    newsData.description || null,
                    newsData.full_content || null,
                    newsData.original_link,
                    newsData.category || 'geral',
                    newsData.tags ? JSON.stringify(newsData.tags) : null,
                    newsData.main_image || null,
                    newsData.author || null,
                    newsData.language || 'pt-BR',
                    newsData.publication_date ? new Date(newsData.publication_date) : new Date(),
                    newsData.status || 'coletada',
                    newsData.score || 0,
                    newsData.content_hash || null,
                    newsData.metadata ? JSON.stringify(newsData.metadata) : null
                ]
            );
            return true;
        } catch (error) {
            console.error(`[NewsRepo] Erro ao inserir notícia (${newsData.title}):`, error.message);
            throw error;
        }
    }

    /**
     * Busca notícias das últimas 24h para usar no cálculo de relevância / tendências
     */
    async getRecentNewsForComparison() {
        try {
            const [rows] = await this.pool.execute(
                `SELECT id, title, original_link FROM news_v2 
                 WHERE publication_date >= NOW() - INTERVAL 24 HOUR`
            );
            return rows;
        } catch (error) {
            console.error('[NewsRepo] Erro ao buscar notícias recentes:', error);
            return [];
        }
    }

    /**
     * Retorna o ranking das notícias mais relevantes do dia, ordenadas pelo score
     * @param {number} limit Quantidade de notícias a retornar
     * @param {number[]} excludedNewsIds IDs já usados na edição anterior
     */
    async getTopNews(limit = 10, excludedNewsIds = []) {
        try {
            console.log(`[NewsRepo] Buscando Top News. Limite: ${limit}`);
            let limitNum = Math.floor(Number(limit));
            if (isNaN(limitNum) || limitNum <= 0) {
                console.warn(`[NewsRepo] Limite inválido: ${limit}. Usando padrão 10.`);
                limitNum = 10;
            }
            limitNum = Math.min(limitNum, 2000);
            const queryLimit = Math.min(limitNum * 5, 5000);
            const excludedIds = [...new Set((excludedNewsIds || [])
                .map(Number)
                .filter(id => Number.isInteger(id) && id > 0))];
            const exclusionClause = excludedIds.length > 0
                ? `AND n.id NOT IN (${excludedIds.map(() => '?').join(', ')})`
                : '';
            const query = includeDiscovery => `SELECT n.id, n.source_id, n.title, n.description,
                        s.name as source_name, s.rss_url as source_rss_url, n.original_link, n.score,
                        n.publication_date, n.status, n.tags, n.category, n.main_image, n.author, n.metadata
                 FROM news_v2 n
                 LEFT JOIN news_sources s ON n.source_id = s.id
                 WHERE n.publication_date >= NOW() - INTERVAL 48 HOUR
                 AND n.status != 'rejeitada'
                 AND ${legacyNewsSql('n', { includeDiscovery })}
                 ${exclusionClause}
                 ORDER BY n.score DESC, n.publication_date DESC
                 LIMIT ${queryLimit}`;
            let rows;
            try {
                [rows] = await this.pool.execute(query(true), excludedIds);
            } catch (error) {
                if (!isMissingDiscoveryTable(error)) throw error;
                [rows] = await this.pool.execute(query(false), excludedIds);
            }
            const technologyNews = deduplicateNews(rows.filter(row => isLegacyNews(row) && isTechnologyNews(row)));
            console.log(
                `[NewsRepo] Candidatas tecnológicas: ${technologyNews.length}/${rows.length}; ` +
                `${rows.length - technologyNews.length} excluída(s) por conteúdo, origem ou duplicidade.`
            );

            // Oversample before filtering so older off-topic records do not crowd out technology news.
            return technologyNews.slice(0, limitNum).map(row => ({
                ...row,
                source_name: row.source_name || 'Fonte Desconhecida'
            }));
        } catch (error) {
            console.error('[NewsRepo] Erro ao buscar Top News:', error);
            console.error(error.stack);
            throw error;
        }
    }

    /**
     * Busca uma notícia pelo seu ID
     * @param {number|string} id ID da notícia
     */
    async findById(id) {
        try {
            const [rows] = await this.pool.execute(
                'SELECT id, title, original_link, category, score, status FROM news_v2 WHERE id = ?',
                [id]
            );
            return rows[0] || null;
        } catch (error) {
            console.error(`[NewsRepo] Erro ao buscar notícia por ID (${id}):`, error);
            throw error;
        }
    }
}

module.exports = NewsRepository;
