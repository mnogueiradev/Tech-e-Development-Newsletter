import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Turnstile from './Turnstile';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileKey, setTurnstileKey] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    if (!turnstileToken) {
      toast.error('Confirme a verificação da Cloudflare antes de se inscrever.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/subscribe', { email, turnstileToken });
      toast.success('Inscrição confirmada com sucesso!');
      setEmail('');
    } catch (error) {
      toast.error(
        error.response?.data?.error || error.response?.data?.message || 'Ocorreu um erro ao assinar. Tente novamente.'
      );
    } finally {
      setLoading(false);
      setTurnstileToken('');
      setTurnstileKey((key) => key + 1);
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
      <Turnstile key={turnstileKey} onToken={setTurnstileToken} />
      <button
        type="submit"
        disabled={loading || !turnstileToken}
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
