import { Link, useLocation } from 'react-router-dom';
import brandMark from '../../assets/techndevn-mark-on-dark.png';

export default function SiteHeader() {
  const { pathname } = useLocation();
  const onEditions = pathname.startsWith('/edicoes');
  const onCategories = pathname.startsWith('/categoria');

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="site-brand" aria-label="Techndevn, início">
          <img className="site-brand__mark" src={brandMark} alt="" aria-hidden="true" />
          <span>Techndevn</span>
        </Link>
        <nav className="site-nav" aria-label="Navegação principal">
          <Link to="/edicoes" aria-current={onEditions ? 'page' : undefined}>
            Edições
          </Link>
          <Link to="/categoria" aria-current={onCategories ? 'page' : undefined}>
            Categorias
          </Link>
          <Link to="/#newsletter-signup" className="site-nav__action">
            Assinar
          </Link>
        </nav>
      </div>
    </header>
  );
}
