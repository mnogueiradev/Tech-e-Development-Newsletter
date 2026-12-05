import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      await api.post('/subscribe', { email });
      toast.success('Inscrição confirmada com sucesso!');
      setEmail('');
    } catch (error) {
      toast.error(
        error.response?.data?.error || error.response?.data?.message || 'Ocorreu um erro ao assinar. Tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      id="newsletter-signup"
      onSubmit={handleSubmit}
      className="newsletter-form"
      aria-busy={loading}
    >
      <div className="newsletter-form__field">
        <label htmlFor="email-address" className="visually-hidden">Endereço de e-mail</label>
        <input
          type="email"
          id="email-address"
          name="email"
          autoComplete="email"
          required
          className="newsletter-form__input"
          placeholder="Seu melhor e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="button-primary newsletter-form__submit"
      >
        {loading ? 'Inscrevendo...' : 'Receber gratuitamente'}
      </button>
      <div aria-live="polite" className="visually-hidden">
        {loading ? 'Enviando...' : ''}
      </div>
    </form>
  );
}
