const KNOWN_TECH_PEOPLE = [
    { key: 'jensen-huang', name: 'Jensen Huang', aliases: ['Jensen Huang', 'Jensen', 'Huang'] },
    { key: 'sam-altman', name: 'Sam Altman', aliases: ['Sam Altman', 'Altman'] },
    { key: 'elon-musk', name: 'Elon Musk', aliases: ['Elon Musk', 'Elon', 'Musk'] },
    { key: 'mark-zuckerberg', name: 'Mark Zuckerberg', aliases: ['Mark Zuckerberg', 'Zuckerberg'] },
    { key: 'sundar-pichai', name: 'Sundar Pichai', aliases: ['Sundar Pichai', 'Pichai'] },
    { key: 'satya-nadella', name: 'Satya Nadella', aliases: ['Satya Nadella', 'Nadella'] },
    { key: 'tim-cook', name: 'Tim Cook', aliases: ['Tim Cook'] },
    { key: 'jeff-bezos', name: 'Jeff Bezos', aliases: ['Jeff Bezos', 'Bezos'] },
    { key: 'andy-jassy', name: 'Andy Jassy', aliases: ['Andy Jassy', 'Jassy'] },
    { key: 'lisa-su', name: 'Lisa Su', aliases: ['Lisa Su'] },
    { key: 'linus-torvalds', name: 'Linus Torvalds', aliases: ['Linus Torvalds', 'Torvalds'] },
    { key: 'demis-hassabis', name: 'Demis Hassabis', aliases: ['Demis Hassabis', 'Hassabis'] },
    { key: 'dario-amodei', name: 'Dario Amodei', aliases: ['Dario Amodei', 'Amodei'] },
    { key: 'mira-murati', name: 'Mira Murati', aliases: ['Mira Murati', 'Murati'] },
    { key: 'ilya-sutskever', name: 'Ilya Sutskever', aliases: ['Ilya Sutskever', 'Sutskever'] },
    { key: 'greg-brockman', name: 'Greg Brockman', aliases: ['Greg Brockman', 'Brockman'] },
    { key: 'mustafa-suleyman', name: 'Mustafa Suleyman', aliases: ['Mustafa Suleyman', 'Suleyman'] },
    { key: 'sergey-brin', name: 'Sergey Brin', aliases: ['Sergey Brin', 'Brin'] },
    { key: 'bill-gates', name: 'Bill Gates', aliases: ['Bill Gates', 'Gates'] },
    { key: 'steve-jobs', name: 'Steve Jobs', aliases: ['Steve Jobs'] },
    { key: 'jack-dorsey', name: 'Jack Dorsey', aliases: ['Jack Dorsey', 'Dorsey'] },
    { key: 'pavel-durov', name: 'Pavel Durov', aliases: ['Pavel Durov', 'Durov'] },
    { key: 'zhang-yiming', name: 'Zhang Yiming', aliases: ['Zhang Yiming'] },
    { key: 'evan-spiegel', name: 'Evan Spiegel', aliases: ['Evan Spiegel', 'Spiegel'] },
    { key: 'palmer-luckey', name: 'Palmer Luckey', aliases: ['Palmer Luckey', 'Luckey'] },
    { key: 'andrej-karpathy', name: 'Andrej Karpathy', aliases: ['Andrej Karpathy', 'Karpathy'] },
    { key: 'andrew-ng', name: 'Andrew Ng', aliases: ['Andrew Ng'] },
    { key: 'fei-fei-li', name: 'Fei-Fei Li', aliases: ['Fei-Fei Li', 'Fei Fei Li'] },
    { key: 'geoffrey-hinton', name: 'Geoffrey Hinton', aliases: ['Geoffrey Hinton', 'Hinton'] },
    { key: 'yann-lecun', name: 'Yann LeCun', aliases: ['Yann LeCun', 'LeCun'] }
];

const PERSON_ROLE = String.raw`(?:ceo|cto|cfo|coo|cpo|ciso|vp|chief executive officer|chief technology officer|chief product officer|chief operating officer|chief financial officer|chief scientist|vice president|founder|co-founder|cofounder|president|chairman|chairwoman|executive|director|researcher|scientist|engineer|professor|developer|creator|entrepreneur|investor|analyst|programmer|presidente|fundador|fundadora|diretor|diretora|executivo|executiva|pesquisador|pesquisadora|cientista|engenheiro|engenheira|professor|professora|desenvolvedor|desenvolvedora|criador|criadora|bilionario|bilionaria|lider)`;
const PERSON_VERB = String.raw`(?:says|said|announces|announced|reveals|revealed|warns|warned|claims|claimed|tells|told|writes|wrote|argues|argued|predicts|predicted|defends|defended|criticizes|criticized|diz|disse|anuncia|anunciou|afirma|afirmou|revela|revelou|alerta|alertou|defende|defendeu|preve|previu|critica|criticou|declara|declarou|avisa|avisou)`;
const NAME_TOKEN = String.raw`[\p{Lu}][\p{Ll}\p{M}]+(?:[-'’][\p{Lu}][\p{Ll}\p{M}]+)*`;
const NAME_SEQUENCE = `${NAME_TOKEN}(?:\\s+${NAME_TOKEN}){1,2}`;

function normalize(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[’]/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
}

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizedMetadata(item) {
    if (item.metadata && typeof item.metadata === 'object') return item.metadata;
    if (typeof item.metadata === 'string') {
        try {
            const parsed = JSON.parse(item.metadata);
            if (parsed && typeof parsed === 'object') return parsed;
        } catch (error) {
            return {};
        }
    }
    return {};
}

function extractPersonEntities(news = {}) {
    const output = new Map();
    const texts = [news.title, news.description, news.summary, news.contentSnippet, news.full_content]
        .filter(value => typeof value === 'string' && value.trim());
    const combinedText = texts.join(' ');
    const normalizedText = normalize(combinedText);

    for (const person of KNOWN_TECH_PEOPLE) {
        for (const alias of person.aliases) {
            const normalizedAlias = normalize(alias);
            const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegex(normalizedAlias)}(?=$|[^\\p{L}\\p{N}])`, 'gu');
            if (pattern.test(normalizedText)) {
                output.set(person.key, { key: person.key, name: person.name });
                break;
            }
        }
    }

    const genericNames = [
        new RegExp(`\\b${PERSON_ROLE}\\s+(${NAME_SEQUENCE})\\b`, 'gu'),
        new RegExp(`\\b(${NAME_SEQUENCE})(?:['’]s)?\\s*,?\\s+(?:(?:is|the|as)\\s+)?${PERSON_ROLE}\\b`, 'gu'),
        new RegExp(`(?:^|[.!?;:\\n—]\\s*|\\s)(${NAME_SEQUENCE})(?:['’]s)?\\s+${PERSON_VERB}\\b`, 'gu'),
        new RegExp(`^\\s*(${NAME_SEQUENCE})(?:['’]s)?\\s*[:—]`, 'gu')
    ];

    const knownFullNames = new Set(KNOWN_TECH_PEOPLE.map(person => normalize(person.name)));
    for (const pattern of genericNames) {
        for (const match of combinedText.matchAll(pattern)) {
            const displayName = String(match[1] || '').replace(/['’]s$/i, '').trim();
            const normalizedName = normalize(displayName);
            if (!normalizedName || knownFullNames.has(normalizedName)) continue;
            const key = `person:${normalizedName.replace(/[^a-z0-9]+/g, '-')}`;
            if (!output.has(key)) output.set(key, { key, name: displayName });
        }
    }

    const metadata = normalizedMetadata(news);
    const declaredPeople = [news.people, metadata.people, metadata.persons].flatMap(value =>
        Array.isArray(value) ? value : value ? [value] : []
    );
    const declaredEntities = [news.entities, metadata.entities].flatMap(value =>
        Array.isArray(value) ? value : value ? [value] : []
    );

    for (const entity of declaredPeople) {
        const displayName = typeof entity === 'string' ? entity : entity?.name || entity?.text;
        addDeclaredPerson(output, displayName);
    }
    for (const entity of declaredEntities) {
        if (typeof entity !== 'object' || !/person|human|people/i.test(String(entity.type || entity.entity_type || entity.entityType || entity.label || entity.category || ''))) continue;
        addDeclaredPerson(output, entity.name || entity.text || entity.value);
    }

    return [...output.values()];
}

function addDeclaredPerson(output, value) {
    const displayName = String(value || '').trim();
    const normalizedName = normalize(displayName);
    if (!normalizedName) return;

    const knownPerson = KNOWN_TECH_PEOPLE.find(person =>
        person.aliases.some(alias => normalize(alias) === normalizedName) || normalize(person.name) === normalizedName
    );
    if (knownPerson) {
        output.set(knownPerson.key, { key: knownPerson.key, name: knownPerson.name });
        return;
    }

    const key = `person:${normalizedName.replace(/[^a-z0-9]+/g, '-')}`;
    output.set(key, { key, name: displayName });
}

function findRepeatedPerson(items = []) {
    const seen = new Map();
    for (const item of items || []) {
        for (const person of extractPersonEntities(item)) {
            if (seen.has(person.key)) {
                return {
                    person: person.name,
                    firstNewsId: Number(seen.get(person.key)),
                    repeatedNewsId: Number(item.id || item.news_id)
                };
            }
            seen.set(person.key, item.id || item.news_id || null);
        }
    }
    return null;
}

module.exports = { extractPersonEntities, findRepeatedPerson };
