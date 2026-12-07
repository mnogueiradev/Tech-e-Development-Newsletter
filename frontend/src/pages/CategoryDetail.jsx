import { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft, Clock, Flame, Sparkles, TrendingUp,
  Mail, BookOpen, Layers, ShieldCheck, Cpu, Code2, Cloud,
  Rocket, Smartphone, Terminal, ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Turnstile from '../components/Turnstile';
import Footer from '../components/Footer';
import SiteHeader from '../components/layout/SiteHeader';
import NewsCard from '../components/NewsCard';
import { trackEvent } from '../utils/analytics';

const CATEGORY_ICONS = {
  ia: <Cpu aria-hidden="true" />,
  ciberseguranca: <ShieldCheck aria-hidden="true" />,
  desenvolvimento: <Code2 aria-hidden="true" />,
  cloud: <Cloud aria-hidden="true" />,
  startups: <Rocket aria-hidden="true" />,
  hardware: <Cpu aria-hidden="true" />,
  mobile: <Smartphone aria-hidden="true" />,
  devops: <Terminal aria-hidden="true" />
};

export default function CategoryDetail() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialPage = parseInt(searchParams.get('page') || '1', 10);
  const initialSort = searchParams.get('sort') || 'score';

  const [category, setCategory] = useState(null);
  const [news, setNews] = useState([]);
  const [sidebar, setSidebar] = useState({ topWeeklyNews: [], recentEditions: [], relatedCategories: [] });
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(initialPage);

  const [subscribeEmail, setSubscribeEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileKey, setTurnstileKey] = useState(0);

  useEffect(() => {
    const fetchCategoryData = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/api/public/categories/${slug}?page=${page}&limit=12&sort=${sort}`);
        setCategory(response.data.category);
        setNews(response.data.news || []);
        setSidebar(response.data.sidebar || { topWeeklyNews: [], recentEditions: [], relatedCategories: [] });
        setPagination(response.data.pagination);
        setLoading(false);
      } catch (err) {
        console.error('Erro ao buscar dados da categoria:', err);
        setError('Categoria não encontrada ou sem artigos no momento.');
        setLoading(false);
      }
    };

    fetchCategoryData();
  }, [slug, page, sort]);

  const handleSortChange = (newSort) => {
    setSort(newSort);
    setPage(1);
    setSearchParams({ sort: newSort, page: '1' });
    trackEvent('category_sort_change', { category: slug, sort: newSort });
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    setSearchParams({ sort, page: newPage.toString() });
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!subscribeEmail) return;
    if (!turnstileToken) {
      toast.error('Confirme a verificação da Cloudflare antes de se inscrever.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/subscribe', {
        email: subscribeEmail,
        topic: slug || 'tecnologia',
        turnstileToken
      });
      toast.success('Inscrição realizada com sucesso! Verifique seu e-mail.');
      setSubscribeEmail('');
      trackEvent('newsletter_subscribe', { category: slug, location: 'category_hero' });
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Erro ao inscrever. Tente novamente.';
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
      setTurnstileToken('');
      setTurnstileKey((key) => key + 1);
    }
  };

  if (loading && !category) {
    return (
      <div className="site-shell">
        <SiteHeader />
        <main className="container pending-page" aria-label="Carregando categoria">
          <span className="page-spinner" aria-hidden="true" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="site-shell">
        <SiteHeader />
        <main className="container error-page">
          <h1>404</h1>
          <p>{error || 'Categoria não encontrada.'}</p>
          <Link to="/categoria" className="button-secondary">
            <ArrowLeft aria-hidden="true" />
            Ver todas as categorias
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const canonicalUrl = `https://techndevn.com/categoria/${category.slug}`;
  const metaTitle = `Notícias de ${category.name} | Techndevn Newsletter`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": metaTitle,
    "description": category.description,
    "url": canonicalUrl,
    "publisher": {
      "@type": "Organization",
      "name": "Techndevn Newsletter",
      "logo": "https://techndevn.com/Banner.png"
    },
    "mainEntity": {
      "@type": "ItemList",
      "itemListElement": news.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "url": item.original_link,
        "name": item.title
      }))
    }
  };

  return (
    <div className="site-shell category-detail-page">
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={category.description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={category.description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={category.description} />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      </Helmet>

      <SiteHeader />

      <main className="container category-detail-main">
        <nav className="page-breadcrumb" aria-label="Caminho">
          <Link to="/">Início</Link>
          <span aria-hidden="true">/</span>
          <Link to="/categoria">Categorias</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{category.name}</span>
        </nav>

        <section className="category-masthead" aria-labelledby="category-title">
          <div className="category-masthead__copy">
            <span className="category-masthead__icon">
              {CATEGORY_ICONS[slug] || <Layers aria-hidden="true" />}
            </span>
            <h1 id="category-title">Hub oficial: {category.name}</h1>
            {category.articleCount > 0 && (
              <p className="category-masthead__count">{category.articleCount} notícias organizadas</p>
            )}
            <p className="category-masthead__description">{category.description}</p>
          </div>

          <div className="category-subscribe">
            <h2>
              <Mail aria-hidden="true" />
              Receba atualizações de {category.name}
            </h2>
            <p>As notícias mais pontuadas pela nossa curadoria na sua caixa de entrada.</p>
            <form onSubmit={handleSubscribe} className="category-subscribe__form" aria-busy={submitting}>
              <label htmlFor="category-email">Seu e-mail</label>
              <input
                id="category-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="seu.email@empresa.com"
                value={subscribeEmail}
                onChange={(e) => setSubscribeEmail(e.target.value)}
                required
                disabled={submitting}
              />
              <Turnstile key={turnstileKey} onToken={setTurnstileToken} />
              <button type="submit" className="button-primary" disabled={submitting || !turnstileToken}>
                {submitting ? 'Inscrevendo...' : 'Assinar Hub Grátis'}
              </button>
            </form>
          </div>
        </section>

        <div className="category-content-grid">
          <section className="category-feed" aria-labelledby="category-feed-title">
            <header className="category-feed__head">
              <h2 id="category-feed-title">
                <Sparkles aria-hidden="true" />
                Artigos em {category.name}
              </h2>
              <div className="category-sort" role="group" aria-label="Ordenar notícias">
                <button
                  type="button"
                  onClick={() => handleSortChange('score')}
                  aria-pressed={sort === 'score'}
                  className={sort === 'score' ? 'category-sort__button is-selected' : 'category-sort__button'}
                >
                  <Flame aria-hidden="true" />
                  Maior score
                </button>
                <button
                  type="button"
                  onClick={() => handleSortChange('recent')}
                  aria-pressed={sort === 'recent'}
                  className={sort === 'recent' ? 'category-sort__button is-selected' : 'category-sort__button'}
                >
                  <Clock aria-hidden="true" />
                  Mais recentes
                </button>
              </div>
            </header>

            {loading ? (
              <div className="category-feed__loading" aria-label="Carregando artigos">
                <span className="page-spinner" aria-hidden="true" />
              </div>
            ) : news.length > 0 ? (
              <div className="category-news-list">
                {news.map(item => (
                  <NewsCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="category-feed__empty">
                <p>Nenhuma notícia encontrada nesta categoria no momento.</p>
                <Link to="/categoria" className="text-link">
                  Ver outras categorias
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            )}

            {pagination && pagination.totalPages > 1 && (
              <nav className="category-pagination" aria-label="Paginação">
                <button
                  type="button"
                  disabled={pagination.currentPage <= 1}
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  className="button-secondary"
                >
                  Anterior
                </button>
                <span>Página {pagination.currentPage} de {pagination.totalPages}</span>
                <button
                  type="button"
                  disabled={pagination.currentPage >= pagination.totalPages}
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  className="button-secondary"
                >
                  Próxima
                </button>
              </nav>
            )}
          </section>

          <aside className="category-sidebar">
            {sidebar.topWeeklyNews && sidebar.topWeeklyNews.length > 0 && (
              <section className="sidebar-section">
                <h2><TrendingUp aria-hidden="true" />Top notícias da semana</h2>
                <ol className="sidebar-top-list">
                  {sidebar.topWeeklyNews.map((item, idx) => (
                    <li key={item.id}>
                      <a
                        href={item.original_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('top_weekly_click', { newsId: item.id, category: slug })}
                        className="sidebar-top-link"
                      >
                        <span className="sidebar-top-number">0{idx + 1}</span>
                        <span className="sidebar-top-copy">
                          <span className="sidebar-top-title">{item.title}</span>
                          <span className="sidebar-top-meta">
                            <span>{item.source_name || 'Fonte'}</span>
                            <span>Score: {item.score}</span>
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {sidebar.recentEditions && sidebar.recentEditions.length > 0 && (
              <section className="sidebar-section">
                <h2><BookOpen aria-hidden="true" />Edições relacionadas</h2>
                <ul className="sidebar-edition-list">
                  {sidebar.recentEditions.map((ed) => (
                    <li key={ed.slug}>
                      <Link to={`/edicoes/${ed.slug}`}>
                        <span>{ed.title}</span>
                        <time dateTime={ed.edition_date}>{new Date(ed.edition_date).toLocaleDateString('pt-BR')}</time>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {sidebar.relatedCategories && sidebar.relatedCategories.length > 0 && (
              <section className="sidebar-section">
                <h2><Layers aria-hidden="true" />Outros hubs de tecnologia</h2>
                <ul className="related-category-list">
                  {sidebar.relatedCategories.map(cat => (
                    <li key={cat.slug}>
                      <Link to={`/categoria/${cat.slug}`}>
                        {cat.name} <span>({cat.articleCount})</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
