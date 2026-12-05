import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__masthead">
          <Link to="/" className="site-footer__brand">
            Techndevn
          </Link>
          <nav className="site-footer__nav" aria-label="Navegação do rodapé">
            <Link to="/">Início</Link>
            <Link to="/edicoes">Arquivo de edições</Link>
            <Link to="/categoria">Categorias</Link>
          </nav>
        </div>
        <p className="site-footer__legal">
          &copy; {currentYear} Techndevn Newsletter.
        </p>
      </div>
    </footer>
  );
}
