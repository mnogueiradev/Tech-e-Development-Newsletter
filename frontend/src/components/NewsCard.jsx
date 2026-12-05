import { Clock, ExternalLink, Calendar, Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategorySlug, getCategoryName } from '../utils/categoryMap';
import { trackEvent } from '../utils/analytics';

export default function NewsCard({ item, priority = false }) {
  const slug = getCategorySlug(item.category);
  const categoryTitle = getCategoryName(slug || item.category);
  const linkUrl = item.original_link || item.url || '#';
  const mainImage = item.main_image || item.image;

  const handleClick = () => {
    trackEvent('news_click', {
      newsId: item.id,
      title: item.title,
      category: slug,
      source: item.source_name
    });
  };

  const formattedDate = item.published_at
    ? new Date(item.published_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
    : null;

  return (
    <article className="news-card">
      {mainImage && (
        <figure className="news-card__figure">
          <img
            src={mainImage}
            alt={item.title}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            className="news-card__image"
            onError={(e) => {
              e.currentTarget.parentElement.style.display = 'none';
            }}
          />
          <figcaption>{item.source_name || 'Fonte Oficial'}</figcaption>
        </figure>
      )}

      <div className="news-card__body">
        <div className="news-card__meta">
          {slug ? (
            <Link
              to={`/categoria/${slug}`}
              onClick={() => trackEvent('category_click', { category: slug })}
              className="news-card__category"
            >
              {categoryTitle}
            </Link>
          ) : (
            <span className="news-card__category">{item.category || 'Tecnologia'}</span>
          )}

          {item.readingTime && (
            <span className="news-card__reading-time">
              <Clock aria-hidden="true" />
              {item.readingTime}
            </span>
          )}

        </div>

        <a
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClick}
          className="news-card__title-link"
        >
          <h3>{item.title}</h3>
          <ExternalLink aria-hidden="true" />
        </a>

        {(item.description || item.summary) && (
          <p className="news-card__description">
            {item.description || item.summary}
          </p>
        )}

        {item.edition_slug && (
          <Link to={`/edicoes/${item.edition_slug}`} className="news-card__edition-link">
            <Bookmark aria-hidden="true" />
            Ver na edição
          </Link>
        )}

        <footer className="news-card__footer">
          <div className="news-card__source">
            <span>{item.source_name || 'Fonte Oficial'}</span>
            {item.score && (
              <span className="news-card__score">
                Score: <strong>{item.score}</strong>
              </span>
            )}
          </div>

          {formattedDate && (
            <time className="news-card__date" dateTime={item.published_at}>
              <Calendar aria-hidden="true" />
              {formattedDate}
            </time>
          )}
        </footer>
      </div>
    </article>
  );
}
