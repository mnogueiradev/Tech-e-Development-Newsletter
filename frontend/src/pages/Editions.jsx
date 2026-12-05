import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight } from 'lucide-react';
import api from '../services/api';
import SiteHeader from '../components/layout/SiteHeader';
import Footer from '../components/Footer';

export default function Editions() {
  const [editions, setEditions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEditions = async () => {
      try {
        const response = await api.get('/api/public/editions');
        setEditions(response.data || []);
      } catch (error) {
        console.error('Error fetching editions:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEditions();
  }, []);

  return (
    <div className="site-shell archive-page">
      <Helmet>
        <title>Arquivo de Edições | Techndevn Newsletter</title>
        <meta name="description" content="Explore o arquivo completo de edições passadas da Techndevn Newsletter. As principais notícias de tecnologia e desenvolvimento." />
        <link rel="canonical" href="https://techndevn.com/edicoes" />
      </Helmet>

      <SiteHeader />

      <main className="container page-main archive-main">
        <nav className="page-breadcrumb" aria-label="Caminho">
          <Link to="/">Início</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Arquivo de edições</span>
        </nav>

        <header className="page-head archive-head">
          <h1>Arquivo de edições</h1>
          <p>
            Todas as edições enviadas aos assinantes, disponíveis gratuitamente.
          </p>
          <Link to="/" className="page-back-link">Voltar para a home</Link>
        </header>

        {loading ? (
          <div className="archive-list" aria-label="Carregando edições">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="archive-skeleton" aria-hidden="true">
                <span />
                <span />
              </div>
            ))}
          </div>
        ) : editions.length > 0 ? (
          <div className="archive-list">
            {editions.map((edition) => (
              <Link
                key={edition.id}
                to={`/edicoes/${edition.slug}`}
                className="archive-row"
              >
                <time dateTime={edition.edition_date}>
                  {new Date(edition.edition_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                </time>
                <h2>
                  {edition.title?.replace(/Tech\s*(?:&|and)\s*Development\s+Newsletter/gi, 'Techndevn Newsletter') || edition.title}
                </h2>
                <p>{edition.description}</p>
                <span className="archive-row__count">{edition.newsCount} notícias</span>
                <span className="archive-row__action">
                  Ler edição
                  <ArrowRight aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="archive-empty">
            <h2>Nenhuma edição encontrada</h2>
            <p>O arquivo de edições ainda está vazio.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
