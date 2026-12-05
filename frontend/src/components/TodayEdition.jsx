import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import NewsCard from './NewsCard';
import api from '../services/api';

export default function TodayEdition() {
  const [edition, setEdition] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEdition = async () => {
      try {
        const response = await api.get('/api/public/today-edition');
        if (response.data && response.data.items && response.data.items.length > 0) {
          setEdition(response.data);
        } else {
          setEdition(null);
        }
      } catch (error) {
        console.error('Error fetching today edition:', error);
        setEdition(null);
      } finally {
        setLoading(false);
      }
    };

    fetchEdition();
  }, []);

  const SkeletonCard = () => (
    <div className="skeleton-news-card" aria-hidden="true">
      <span className="skeleton-news-card__line skeleton-news-card__line--short" />
      <span className="skeleton-news-card__line skeleton-news-card__line--title" />
      <span className="skeleton-news-card__line skeleton-news-card__line--body" />
    </div>
  );

  return (
    <section className="today-edition" aria-labelledby="today-edition-title">
      <div className="container">
        <div className="today-edition__head">
          <div>
            <h2 id="today-edition-title">
              {edition?.editionTitle || 'A edição de hoje'}
            </h2>
            <div className="today-edition__meta">
              {edition?.date && (
                <time dateTime={edition.date}>
                  {new Date(edition.date).toLocaleDateString('pt-BR', { dateStyle: 'long' })}
                </time>
              )}
              <p>Esta é a mesma edição enviada aos assinantes hoje às 08:00.</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="today-edition__grid" aria-label="Carregando edição">
            {[...Array(4)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : edition && edition.items?.length > 0 ? (
          <>
            <div className="today-edition__grid">
              {edition.items.slice(0, 4).map((item, index) => (
                <NewsCard key={item.id} item={item} priority={index === 0} />
              ))}
            </div>
            <div className="today-edition__action">
              <Link to={`/edicoes/${edition.date}`} className="button-secondary">
                Ler edição completa online
              </Link>
            </div>
          </>
        ) : (
          <div className="today-edition__empty">
            <h3>Edição em preparação</h3>
            <p>
              Nossa equipe editorial ainda está selecionando e analisando as notícias de hoje. Inscreva-se acima para ser o primeiro a receber.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
