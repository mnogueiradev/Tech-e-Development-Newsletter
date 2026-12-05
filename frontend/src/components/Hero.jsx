import { Clock } from 'lucide-react';
import brandBanner from '../assets/tech-development-newsletter.png';
import NewsletterForm from './NewsletterForm';

export function HeroIssueContinuation() {
  return (
    <section className="hero-issue-continuation" aria-label="Continuação do exemplo de edição">
      <div className="container hero-issue-continuation__inner">
        <article className="hero-issue__story">
          <h2>A grande mudança de arquitetura do servidor Kubernetes</h2>
          <div className="hero-issue__meta">
            <span>Cloud &amp; infra</span>
            <span className="hero-issue__reading-time"><Clock aria-hidden="true" />1 min</span>
          </div>
        </article>

        <article className="hero-issue__story">
          <h2>React 19 lança recursos muito aguardados para compilação otimizada</h2>
          <div className="hero-issue__meta">
            <span>Desenvolvimento</span>
            <span className="hero-issue__reading-time"><Clock aria-hidden="true" />3 min</span>
          </div>
        </article>

        <p className="hero-issue__foot">E mais 6 histórias completas na edição…</p>
      </div>
    </section>
  );
}

export default function Hero() {
  return (
    <section className="home-hero">
      <div className="container home-hero__grid">
        <div className="home-hero__copy">
          <h1>9 notícias de tecnologia que importam.</h1>
          <p className="home-hero__lead">
            5 min para devs, IA e líderes antes do mercado abrir.
          </p>

          <NewsletterForm />

          <p className="home-hero__promise">
            Enviada de segunda a sexta. Sem spam. Cancele quando quiser.
          </p>
        </div>

        <aside className="hero-issue" aria-labelledby="hero-issue-title">
          <img
            className="hero-issue__brand"
            src={brandBanner}
            alt="Faixa da Tech & Development Newsletter, com uma caneca de café e símbolos de programação."
          />
          <header className="hero-issue__head">
            <p>A edição de hoje</p>
            <time>08:00 AM</time>
          </header>
          <h2 id="hero-issue-title" className="hero-issue__title">
            Top 9 de Tecnologia
          </h2>

          <div className="hero-issue__stories">
            <article className="hero-issue__story hero-issue__story--lead">
              <h3>Novo modelo open-source supera GPT-4 em testes de raciocínio lógico</h3>
              <div className="hero-issue__meta">
                <span>Inteligência artificial</span>
                <span className="hero-issue__reading-time"><Clock aria-hidden="true" />2 min</span>
              </div>
              <p>Pesquisadores lançaram hoje um modelo com 7B parâmetros que promete rodar localmente com performance inédita.</p>
            </article>
          </div>
        </aside>
      </div>
    </section>
  );
}
