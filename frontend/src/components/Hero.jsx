import { Clock } from 'lucide-react';
import issuePreview from '../assets/newsletter-preview.png';
import NewsletterForm from './NewsletterForm';

export function IssueSample() {
  return (
    <section className="issue-sample" aria-labelledby="hero-issue-title">
      <div className="container">
        <header className="issue-sample__head">
          <div>
            <h2 id="hero-issue-title">Top 9 de Tecnologia</h2>
            <p>A edição de hoje, às <time>08:00 AM</time>.</p>
          </div>
          <p className="issue-sample__more">E mais 6 histórias completas na edição…</p>
        </header>

        <div className="issue-sample__rows">
          <article className="issue-sample__row issue-sample__row--lead">
            <div className="issue-sample__copy">
              <h3>Novo modelo open-source supera GPT-4 em testes de raciocínio lógico</h3>
              <p>Pesquisadores lançaram hoje um modelo com 7B parâmetros que promete rodar localmente com performance inédita.</p>
            </div>
            <div className="issue-sample__meta">
              <span>Inteligência artificial</span>
              <span><Clock aria-hidden="true" />2 min</span>
            </div>
          </article>

          <article className="issue-sample__row">
            <div className="issue-sample__copy">
              <h3>A grande mudança de arquitetura do servidor Kubernetes</h3>
            </div>
            <div className="issue-sample__meta">
              <span>Cloud &amp; infra</span>
              <span><Clock aria-hidden="true" />1 min</span>
            </div>
          </article>

          <article className="issue-sample__row">
            <div className="issue-sample__copy">
              <h3>React 19 lança recursos muito aguardados para compilação otimizada</h3>
            </div>
            <div className="issue-sample__meta">
              <span>Desenvolvimento</span>
              <span><Clock aria-hidden="true" />3 min</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default function Hero() {
  return (
    <section className="home-hero" aria-labelledby="home-hero-title">
      <div className="container home-hero__grid">
        <div className="home-hero__copy">
          <h1 id="home-hero-title">9 notícias de tecnologia que importam.</h1>
          <p className="home-hero__lead">
            5 min para devs, IA e líderes antes do mercado abrir.
          </p>

          <NewsletterForm />

          <p className="home-hero__promise">
            Enviada de segunda a segunda. Sem spam. Cancele quando quiser.
          </p>
        </div>

        <figure className="newsletter-preview" data-kind="product">
          <img
            src={issuePreview}
            alt="Recorte de uma edição da newsletter, com uma matéria sobre bateria de ferro e tecnologia no Brasil."
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <figcaption>Trecho de uma edição da newsletter.</figcaption>
        </figure>
      </div>
    </section>
  );
}
