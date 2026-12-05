import SiteHeader from '../components/layout/SiteHeader';
import Hero, { HeroIssueContinuation } from '../components/Hero';
import TodayEdition from '../components/TodayEdition';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div className="site-shell home-page">
      <SiteHeader />
      <main className="home-main">
        <Hero />
        <HeroIssueContinuation />
        <TodayEdition />
      </main>
      <Footer />
    </div>
  );
}
