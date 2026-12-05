import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ExternalLink, Bookmark, ArrowUp } from 'lucide-react';
import api from '../services/api';
import Footer from '../components/Footer';
import SiteHeader from '../components/layout/SiteHeader';
import { getCategorySlug, getCategoryName } from '../utils/categoryMap';
import { trackEvent } from '../utils/analytics';

export default function EditionDetail() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEdition = async () => {
      try {
        const response = await api.get(`/api/public/editions/${slug}`);
        setData(response.data);
      } catch (err) {
        console.error('Error fetching edition detail:', err);
        setError('Edição não encontrada.');
      } finally {
        setLoading(false);
      }
    };
    fetchEdition();
  }, [slug]);

  if (loading) {
    return (
      <div className="site-shell">
        <SiteHeader />
        <main className="container pending-page" aria-label="Carregando edição">
          <span className="page-spinner" aria-hidden="true" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="site-shell">
        <SiteHeader />
        <main className="container error-page">
          <h1>404</h1>
          <p>{error || 'Edição não encontrada.'}</p>
          <Link to="/edicoes" className="button-secondary">
            Voltar para o arquivo
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const { edition, items } = data;
  const editionTitle = (edition.title || '').replace(/Tech\s*(?:&|and)\s*Development\s+Newsletter/gi, 'Techndevn Newsletter');
  const formattedDate = new Date(edition.edition_date).toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const canonicalUrl = `https://techndevn.com/edicoes/${slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": editionTitle,
    "image": items.filter(i => i.main_image).map(i => i.main_image),
    "datePublished": new Date(edition.edition_date).toISOString(),
    "dateModified": new Date(edition.edition_date).toISOString(),
    "author": [{
      "@type": "Organization",
      "name": "Techndevn Newsletter",
      "url": "https://techndevn.com/"
    }],
    "publisher": {
      "@type": "Organization",
      "name": "Techndevn Newsletter",
      "logo": "https://techndevn.com/Banner.png"
    },
    "description": edition.description,
    "hasPart": items.map(item => ({
      "@type": "WebPageElement",
      "name": item.title,
      "url": item.original_link
    }))
  };

  return (
    <div className="site-shell edition-detail-page">
      <Helmet>
        <title>{editionTitle} | Techndevn Newsletter</title>
        <meta name="description" content={edition.description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={editionTitle} />
        <meta property="og:description" content={edition.description} />
        <meta property="og:image" content={items.find(i => i.main_image)?.main_image || 'https://techndevn.com/Banner.png'} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      </Helmet>

      <SiteHeader />

      <main className="container edition-main">
        <nav className="page-breadcrumb" aria-label="Caminho">
          <Link to="/">Início</Link>
          <span aria-hidden="true">/</span>
          <Link to="/edicoes">Arquivo de edições</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{editionTitle}</span>
        </nav>

        <header className="edition-head">
          <time dateTime={edition.edition_date}>{formattedDate}</time>
          <h1>{editionTitle}</h1>
          <p>{edition.description}</p>
          <div className="edition-count">
            <span><Bookmark aria-hidden="true" />{items.length} notícias selecionadas</span>
          </div>
        </header>

        <section className="edition-subscribe" aria-labelledby="edition-subscribe-title">
          <div>
            <h2 id="edition-subscribe-title">Receba a próxima edição em primeira mão</h2>
            <p>Junte-se a milhares de desenvolvedores e receba nossa curadoria diária no seu e-mail.</p>
          </div>
          <Link to="/" className="button-primary">
            Quero me inscrever gratuitamente
          </Link>
        </section>

        <ol className="edition-stories">
          {items.map((item, index) => {
            const catSlug = getCategorySlug(item.category);
            const catName = getCategoryName(catSlug || item.category);

            return (
              <li key={item.id}>
                <article className="edition-story">
                  <span className="edition-story__number" aria-label={`Notícia ${index + 1}`}>
                    {index + 1}
                  </span>

                  <div className="edition-story__body">
                    <div className="edition-story__meta">
                      {catSlug ? (
                        <Link
                          to={`/categoria/${catSlug}`}
                          onClick={() => trackEvent('category_click', { category: catSlug, from: 'edition_detail' })}
                          className="story-category"
                        >
                          {catName}
                        </Link>
                      ) : (
                        <span className="story-category">{item.category || 'Tecnologia'}</span>
                      )}
                      <span className="story-source">{item.source_name || 'Fonte Oficial'}</span>
                      {item.score && (
                        <span className="story-score">Score: <strong>{item.score}</strong></span>
                      )}
                    </div>

                    <a
                      href={item.original_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent('news_click', { newsId: item.id, edition: slug })}
                      className="edition-story__title-link"
                    >
                      <h2>{item.title}</h2>
                      <ExternalLink aria-hidden="true" />
                    </a>

                    {item.main_image && (
                      <a href={item.original_link} target="_blank" rel="noopener noreferrer" className="edition-story__image-link">
                        <figure>
                          <img
                            src={item.main_image}
                            alt={item.title}
                            loading={index === 0 ? 'eager' : 'lazy'}
                            fetchPriority={index === 0 ? 'high' : 'auto'}
                            decoding="async"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                          <figcaption>{item.source_name || 'Fonte Oficial'}</figcaption>
                        </figure>
                      </a>
                    )}

                    <p className="edition-story__description">{item.description}</p>

                    <div className="edition-story__source-link">
                      <a href={item.original_link} target="_blank" rel="noopener noreferrer">
                        Ler matéria original
                        <ExternalLink aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        <nav className="edition-bottom-nav" aria-label="Navegação da edição">
          <Link to="/edicoes" className="text-link">
            <ArrowLeft aria-hidden="true" />
            Voltar ao arquivo
          </Link>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="text-link"
          >
            Voltar ao topo
            <ArrowUp aria-hidden="true" />
          </a>
        </nav>
      </main>

      <Footer />
    </div>
  );
}
