const RESEND_API_URL = 'https://api.resend.com/emails';
const { isBraveDiscovered, getNewsOriginRows } = require('./editorial/legacyNewsPolicy');
const { isTechnologyNews } = require('./technologyNewsFilter');
const { classifyAdvertisement } = require('./adDetector');
const { findRepeatedPerson } = require('./selection/personDetector');

// Respeita o rate limit do Resend (10 req/s): até 3 tentativas em caso de 429
const MAX_ATTEMPTS = 3;
const RETRY_DELAYS_SECONDS = [2, 5, 10];

/**
 * Envia um e-mail utilizando a API do Resend
 * @param {Object} params
 * @param {string} params.to E-mail do destinatário
 * @param {string} params.subject Assunto do e-mail
 * @param {string} params.html Corpo do e-mail em formato HTML
 * @returns {Promise<{success: boolean, id?: string, error?: string}>}
 */
async function sendEmail({ to, subject, html, text, unsubscribeUrl }) {
    const FROM_EMAIL = process.env.FROM_EMAIL || 'newsletter@techndevn.com';
    const FROM_NAME = 'Techndevn Newsletter';
    const RESEND_API_KEY = process.env.RESEND_API_KEY;

    if (!RESEND_API_KEY) {
        console.error("❌ Erro: RESEND_API_KEY não configurada.");
        return { success: false, error: "Missing API Key" };
    }
    console.log('📧 to recebido:', to, 'Tipo:', typeof to);

    const payload = {
        from: `${FROM_NAME} <${FROM_EMAIL}>`,
        to: [to],
        subject: subject,
        html: html,
        text: text || htmlToText(html)
    };

    if (unsubscribeUrl) {
        const parsedUnsubscribeUrl = new URL(unsubscribeUrl);
        if (parsedUnsubscribeUrl.protocol !== 'https:') {
            return { success: false, error: 'Unsubscribe URL must use HTTPS' };
        }

        payload.headers = {
            'List-Unsubscribe': `<${parsedUnsubscribeUrl.href}>`,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
        };
    }

    try {
        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            const response = await fetch(RESEND_API_URL, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${RESEND_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json().catch(() => ({}));

            if (response.status === 429) {
                if (attempt >= MAX_ATTEMPTS) {
                    // 3ª falha: devolve {success:false} como antes
                    console.log(`[RESEND] 429 para ${to} — tentativa ${attempt} (última), desistindo.`);
                    console.error(`❌ Erro da API do Resend (${response.status}):`, data);
                    return { success: false, error: data.message || `HTTP ${response.status}` };
                }

                // 1ª falha 429: respeita o header Retry-After (em segundos) se existir; senão, backoff fixo
                let waitSeconds = RETRY_DELAYS_SECONDS[attempt - 1];
                if (attempt === 1) {
                    const retryAfter = parseInt(response.headers.get('retry-after'), 10);
                    if (Number.isFinite(retryAfter) && retryAfter >= 0) {
                        waitSeconds = retryAfter;
                    }
                }

                console.log(`[RESEND] 429 para ${to} — tentativa ${attempt}, aguardando ${waitSeconds}s.`);
                await new Promise(r => setTimeout(r, waitSeconds * 1000));
                continue;
            }

            if (!response.ok) {
                console.error(`❌ Erro da API do Resend (${response.status}):`, data);
                return { success: false, error: data.message || `HTTP ${response.status}` };
            }

            console.log(`✅ Email enviado via Resend para: ${to}`);
            return { success: true, id: data.id || 'dispatched' };
        }

        // Inalcançável: o laço sempre retorna na última tentativa
        return { success: false, error: 'HTTP 429' };
    } catch (error) {
        console.error("❌ Falha de rede/timeout ao enviar via Resend:", error.message);
        return { success: false, error: error.message };
    }
}

/**
 * Legacy newsletter boundary. The old email template must never dispatch Brave-discovered
 * candidates; those belong to the separate approved editorial-edition delivery flow.
 */
async function sendLegacyNewsletterEmail({ pool, newsItems, to, subject, html, text, unsubscribeUrl, send = sendEmail }) {
    if (!pool || !Array.isArray(newsItems)) {
        throw new TypeError('pool e newsItems são obrigatórios para envio da newsletter legada.');
    }
    const items = newsItems;
    const ids = items.map(item => Number(item?.id || item?.news_id));
    if (items.some((item, index) => !Number.isInteger(ids[index]) || ids[index] <= 0)) {
        throw new Error('Envio bloqueado: notícia sem ID verificável.');
    }

    if (ids.length) {
        const uniqueIds = [...new Set(ids)];
        const rows = await getNewsOriginRows(pool, uniqueIds);
        const verifiedIds = new Set(rows.map(row => Number(row.id)));
        if (uniqueIds.some(id => !verifiedIds.has(id))) {
            throw new Error('Envio bloqueado: nem todas as notícias puderam ser verificadas no banco.');
        }
        const braveItems = rows.filter(isBraveDiscovered);
        if (braveItems.length) {
            const error = new Error('Envio legado bloqueado: notícias descobertas pela Brave exigem o fluxo editorial aprovado.');
            error.code = 'UNAPPROVED_EDITORIAL_CONTENT';
            error.blockedNewsIds = braveItems.map(item => Number(item.id));
            throw error;
        }
        const advertisementItems = rows.filter(item => classifyAdvertisement(item).isAdvertisement);
        if (advertisementItems.length) {
            const error = new Error('Envio legado bloqueado: conteúdo promocional identificado na edição.');
            error.code = 'ADVERTISEMENT_CONTENT_BLOCKED';
            error.blockedNewsIds = advertisementItems.map(item => Number(item.id));
            throw error;
        }
        const offTopicItems = rows.filter(item => !isTechnologyNews(item));
        if (offTopicItems.length) {
            const error = new Error('Envio legado bloqueado: notícia sem relevância tecnológica confirmada.');
            error.code = 'OFF_TOPIC_NEWS_BLOCKED';
            error.blockedNewsIds = offTopicItems.map(item => Number(item.id));
            throw error;
        }
        const repeatedPerson = findRepeatedPerson(rows);
        if (repeatedPerson) {
            const error = new Error(`Envio legado bloqueado: ${repeatedPerson.person} aparece em mais de uma notícia da edição.`);
            error.code = 'REPEATED_PERSON_CONTENT_BLOCKED';
            error.blockedNewsIds = [repeatedPerson.firstNewsId, repeatedPerson.repeatedNewsId]
                .filter(id => Number.isInteger(id) && id > 0);
            throw error;
        }
    }

    return send({ to, subject, html, text, unsubscribeUrl });
}

async function sendDiagnosticEmail({ to = process.env.RESEND_DIAGNOSTIC_TO } = {}) {
    if (!['development', 'test'].includes(process.env.NODE_ENV) || process.env.ALLOW_RESEND_DIAGNOSTIC !== '1') {
        throw new Error('Diagnóstico do Resend bloqueado: exige NODE_ENV=development ou test e ALLOW_RESEND_DIAGNOSTIC=1.');
    }
    if (!to) throw new Error('Defina RESEND_DIAGNOSTIC_TO para o destinatário do diagnóstico.');
    return sendEmail({
        to,
        subject: 'Diagnóstico manual do Resend',
        html: '<p>Mensagem de diagnóstico do Resend. Nenhuma notícia foi incluída.</p>'
    });
}

function htmlToText(html) {
    return html
        .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<\s*br\b[^>]*\/?>/gi, '\n')
        .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#0?39;/gi, "'")
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n[ \t]+/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

module.exports = { sendLegacyNewsletterEmail, sendDiagnosticEmail };
