import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Cpu, ShieldCheck, Code2, Cloud, Rocket, Smartphone, Terminal, ArrowRight } from 'lucide-react';
import Footer from '../components/Footer';
import SiteHeader from '../components/layout/SiteHeader';
import api from '../services/api';
import { trackEvent } from '../utils/analytics';

const CATEGORY_ICONS = {
  ia: <Cpu aria-hidden="true" />,
  ciberseguranca: <ShieldCheck aria-hidden="true" />,
  desenvolvimento: <Code2 aria-hidden="true" />,
  cloud: <Cloud aria-hidden="true" />,
  startups: <Rocket aria-hidden="true" />,
  hardware: <Cpu aria-hidden="true" />,
  mobile: <Smartphone aria-hidden="true" />,
  devops: <Terminal aria-hidden="true" />,
};

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/api/public/categories');
        setCategories(response.data);
      } catch (error) {
        console.error('Erro ao carregar categorias:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Hubs Editoriais de Tecnologia | Techndevn Newsletter",
    "description": "Explore notícias curadas por verticais temáticas: IA, Cibersegurança, Desenvolvimento, Cloud Computing, Startups, Hardware, Mobile e DevOps.",
    "url": "https://techndevn.com/categoria",
    "publisher": {
      "@type": "Organization",
      "name": "Techndevn Newsletter",
      "logo": "https://techndevn.com/Banner.png"
    }
  };

  return (
    <div className="site-shell categories-page">
      <Helmet>
        <title>Hubs Editoriais de Tecnologia | Techndevn Newsletter</title>
        <meta name="description" content="Navegue pelas verticais de IA, Cibersegurança, Desenvolvimento de Software, Cloud Computing, Startups, Hardware, Mobile e DevOps." />
        <link rel="canonical" href="https://techndevn.com/categoria" />
        <meta property="og:title" content="Hubs Editoriais de Tecnologia | Techndevn Newsletter" />
        <meta property="og:description" content="Exploração técnica por categorias: notícias, tendências e análises curadas sobre desenvolvimento e inovação." />
        <meta property="og:url" content="https://techndevn.com/categoria" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      </Helmet>

      <SiteHeader />

      <main className="container page-main categories-main">
        <nav className="page-breadcrumb" aria-label="Caminho">
          <Link to="/">Início</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Categorias</span>
        </nav>

        <header className="page-head categories-head">
          <h1>Hubs editoriais de tecnologia</h1>
          <p>
            Oito verticais reúnem notícias selecionadas por algoritmo editorial e precisão técnica.
          </p>
        </header>

        {loading ? (
          <div className="category-grid" aria-label="Carregando categorias">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="category-skeleton" aria-hidden="true">
                <span />
                <span />
              </div>
            ))}
          </div>
        ) : (
          <div className="category-grid">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/categoria/${cat.slug}`}
                onClick={() => trackEvent('category_click', { category: cat.slug })}
                className="category-row"
              >
                <span className="category-row__icon">
                  {CATEGORY_ICONS[cat.slug] || <Code2 aria-hidden="true" />}
                </span>
                <span className="category-row__content">
                  <span className="category-row__title">{cat.name}</span>
                  <span className="category-row__description">{cat.description}</span>
                </span>
                {cat.articleCount !== undefined && (
                  <span className="category-row__count">{cat.articleCount} artigos</span>
                )}
                <span className="category-row__action">
                  Explorar
                  <ArrowRight aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
