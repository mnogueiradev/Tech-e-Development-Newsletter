import { Link } from 'react-router-dom';
import brandMark from '../assets/techndevn-mark-on-dark.png';

export default function Footer({ showSocials = false }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__masthead">
          <Link to="/" className="site-footer__brand">
            <img className="site-brand__mark" src={brandMark} alt="" aria-hidden="true" />
            <span>Techndevn</span>
          </Link>
          <nav className="site-footer__nav" aria-label="Navegação do rodapé">
            <Link to="/">Início</Link>
            <Link to="/edicoes">Arquivo de edições</Link>
            <Link to="/categoria">Categorias</Link>
          </nav>
        </div>
        <div className="site-footer__bottom">
          <p className="site-footer__legal">&copy; {currentYear} Techndevn Newsletter.</p>
          {showSocials && (
            <nav className="site-footer__socials" aria-label="Redes sociais">
              <a href="https://www.linkedin.com/in/matheus-nogueira-038281267/" target="_blank" rel="noopener noreferrer">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M5.5 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM3.4 9.5h4.2V21H3.4V9.5Zm6.8 0h4v1.6c.7-1.2 2-1.9 3.7-1.9 3.7 0 4.6 2.4 4.6 5.6V21h-4.2v-5.5c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V21h-4.2V9.5Z" />
                </svg> LinkedIn
              </a>
              <a href="https://www.instagram.com/techndevn.news/" target="_blank" rel="noopener noreferrer">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg> Instagram
              </a>
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}
