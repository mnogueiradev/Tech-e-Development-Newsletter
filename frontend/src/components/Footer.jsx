import { Link } from 'react-router-dom';
import { Instagram, Linkedin } from 'lucide-react';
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
                <Linkedin aria-hidden="true" size={18} /> LinkedIn
              </a>
              <a href="https://www.instagram.com/techndevn.news/" target="_blank" rel="noopener noreferrer">
                <Instagram aria-hidden="true" size={18} /> Instagram
              </a>
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}
