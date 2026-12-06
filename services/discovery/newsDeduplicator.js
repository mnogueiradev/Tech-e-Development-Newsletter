const { normalizeUrl } = require('./newsNormalizer');

function normalizeTitle(title) {
  return String(title || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function titleSimilarity(left, right) {
  const a = new Set(normalizeTitle(left).split(' ').filter(word => word.length > 2));
  const b = new Set(normalizeTitle(right).split(' ').filter(word => word.length > 2));
  if (a.size < 3 || b.size < 3) return 0;
  let intersection = 0;
  for (const word of a) if (b.has(word)) intersection++;
  return intersection / (a.size + b.size - intersection);
}

function publicationDay(item) {
  const value = item.publication_date || item.published_at;
  const timestamp = value ? new Date(value).getTime() : NaN;
  return Number.isFinite(timestamp) ? Math.floor(timestamp / 86400000) : null;
}

function areDuplicateNews(left, right) {
  const leftUrl = normalizeUrl(left.canonical_url || left.original_link || left.link);
  const rightUrl = normalizeUrl(right.canonical_url || right.original_link || right.link);
  if (leftUrl && rightUrl && leftUrl === rightUrl) return true;

  const leftTitle = normalizeTitle(left.title);
  if (!leftTitle || leftTitle !== normalizeTitle(right.title)) return false;
  const leftDay = publicationDay(left);
  const rightDay = publicationDay(right);
  return leftDay === null || rightDay === null || Math.abs(leftDay - rightDay) <= 7;
}

function deduplicateNews(items = []) {
  const seenUrls = new Set();
  const seenTitles = new Map();
  const unique = [];

  for (const item of Array.isArray(items) ? items : []) {
    if (!item) continue;
    const url = normalizeUrl(item.canonical_url || item.original_link || item.link);
    const title = normalizeTitle(item.title);
    const day = publicationDay(item);
    const titleDays = title ? seenTitles.get(title) : null;
    let duplicate = Boolean(url && seenUrls.has(url));

    if (!duplicate && titleDays) {
      if (day === null) {
        duplicate = titleDays.size > 0;
      } else {
        duplicate = titleDays.has('unknown');
        for (let offset = -7; !duplicate && offset <= 7; offset++) {
          duplicate = titleDays.has(day + offset);
        }
      }
    }
    if (duplicate) continue;

    unique.push(item);
    if (url) seenUrls.add(url);
    if (title) {
      if (!seenTitles.has(title)) seenTitles.set(title, new Set());
      seenTitles.get(title).add(day === null ? 'unknown' : day);
    }
  }
  return unique;
}

function detectDuplicate(item, records = [], threshold = 0.82) {
  for (const row of records) {
    if (normalizeUrl(row.canonical_url || row.original_link) === item.canonicalUrl) {
      return { kind: 'exact', newsId: Number(row.news_id || row.id), similarity: 1 };
    }
  }
  for (const row of records) {
    if (String(row.source_domain || '').toLowerCase() !== item.sourceDomain.toLowerCase()) continue;
    const similarity = titleSimilarity(item.title, row.title);
    if (similarity >= threshold) {
      return { kind: 'possible', newsId: Number(row.news_id || row.id), similarity };
    }
  }
  return { kind: 'none', newsId: null, similarity: 0 };
}

module.exports = { normalizeTitle, titleSimilarity, detectDuplicate, areDuplicateNews, deduplicateNews };
