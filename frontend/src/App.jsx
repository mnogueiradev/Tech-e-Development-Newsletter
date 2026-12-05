import { Toaster } from 'react-hot-toast';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Editions from './pages/Editions';
import EditionDetail from './pages/EditionDetail';
import Categories from './pages/Categories';
import CategoryDetail from './pages/CategoryDetail';
import './App.css';

function App() {
  return (
    <>
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: 'var(--color-brand-card)',
            color: 'var(--color-brand-text)',
            border: '1px solid var(--color-brand-border)',
          },
          success: {
            iconTheme: {
              primary: 'var(--color-brand-accent)',
              secondary: 'var(--color-brand-dark)',
            },
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/edicoes" element={<Editions />} />
        <Route path="/edicoes/:slug" element={<EditionDetail />} />
        <Route path="/categoria" element={<Categories />} />
        <Route path="/categoria/:slug" element={<CategoryDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
