import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLang } from '../contexts/LanguageContext';
import GoogleLoginButton from '../components/GoogleLoginButton';

export default function LoginPage() {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const user = await auth.login({ email, motDePasse });
    if (user) {
      if (user.role === 'ADMIN') navigate('/admin');
      else navigate('/');
    } else {
      setError(t('auth.errorLogin'));
    }
  };

  const bgUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuBFHFCDW1tnG9CzPHUehO3dhti9Y5jYphvSziQv-Sa3_nQd6U0ZqTYZlU-VnMjjyNvLfzDevI38ABec6iyy19RwPENPPWb5pU_tYkhbtMDZcKsx5n5_AnzXXJ2ElwPxvgSTOHM9PEY9bhgBwuY4aVhTpW7BDu3KrmDNc9pHcl6prXUdpKGWV40TbY6akLzaajDRmRQVFMx_8x46ypF7V0p_9gSQ2CUuOOdYy4gT2md8vxEEbIyURMGggQczr1MXnunZXpGyWSUx5KE";

  return (
    <main className="flex flex-col md:flex-row min-h-screen w-full bg-background text-on-background font-body-md">
      <section className="relative w-full md:w-1/2 lg:w-3/5 min-h-[40vh] md:min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgUrl})` }} aria-hidden="true">
          <div className="absolute inset-0 bg-primary/20 backdrop-blur-[2px]"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"></div>
        </div>
        <div className="relative z-10 px-4 md:px-10 text-white max-w-2xl">
          <span className="inline-block px-4 py-1 mb-6 bg-white/10 backdrop-blur-md rounded-full border border-white/20 font-label-md text-label-md tracking-wider">
            EXPLORE THE EXTRAORDINARY
          </span>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg mb-4 drop-shadow-lg">
            Your journey begins with a single click.
          </h1>
          <p className="font-body-lg text-body-lg text-white/90 max-w-lg">
            Sign in to access your curated travel itineraries and discover hidden gems across the globe with BEL Voyage.
          </p>
        </div>
        <div className="absolute bottom-8 left-8 flex items-center gap-4 text-white/60">
          <div className="w-12 h-[1px] bg-white/40"></div>
          <p className="font-caption text-caption">Mediterranean Escape — 2024 Collection</p>
        </div>
      </section>

      <section className="w-full md:w-1/2 lg:w-2/5 flex items-center justify-center bg-white p-4 md:p-10">
        <div className="w-full max-w-md">
          <div className="mb-12 flex flex-col items-center md:items-start">
            <img alt="BEL Voyage Logo" className="h-12 mb-8" src="/logo.png" />
            <h2 className="font-headline-lg text-headline-lg text-ink">{t('auth.loginTitle')}</h2>
            <p className="text-ink/70 font-body-md mt-2">{t('auth.loginSubtitle')}</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="email">{t('auth.email').toUpperCase()}</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-primary transition-colors">mail</span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g., traveler@domain.com"
                  className="w-full pl-10 pr-4 py-3 bg-white border-[1.5px] border-border rounded-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-ink placeholder:text-muted"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="password">{t('auth.password').toUpperCase()}</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-primary transition-colors">lock</span>
                <input
                  id="password"
                  name="motDePasse"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={motDePasse}
                  onChange={e => setMotDePasse(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 bg-white border-[1.5px] border-border rounded-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all text-ink placeholder:text-muted"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors"
                >
                  <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between py-2">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center">
                  <input className="peer appearance-none w-5 h-5 border-[1.5px] border-outline-variant rounded bg-white checked:bg-primary-container checked:border-primary-container transition-all cursor-pointer" type="checkbox" />
                  <span className="material-symbols-outlined absolute inset-0 text-white text-sm scale-0 peer-checked:scale-100 flex items-center justify-center transition-transform" style={{ fontVariationSettings: "'wght' 600" }}>check</span>
                </div>
                <span className="text-on-surface-variant font-body-md group-hover:text-on-surface transition-colors">Remember me</span>
              </label>
              <a className="text-primary hover:text-primary-container font-label-md text-label-md transition-colors underline-offset-4 hover:underline" href="#">Forgot Password?</a>
            </div>

            {error && <div className="text-red-600">{error}</div>}

            <button className="w-full py-4 bg-primary text-white font-headline-md text-headline-md rounded-lg shadow-md hover:bg-primaryHover active:scale-[0.98] transition-all flex items-center justify-center gap-2" type="submit">
              {t('auth.loginBtn')}
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-caption font-caption">
              <span className="px-4 bg-white text-ink/70 uppercase tracking-widest">Ou continuer avec</span>
            </div>
          </div>

          <div className="mb-8">
            <GoogleLoginButton />
          </div>

          <p className="text-center text-on-surface-variant font-body-md">
            New to BEL Voyage?{' '}
            <a href="/register" className="text-secondary font-bold hover:text-secondary-container transition-colors ml-1">Create an account</a>
          </p>
        </div>
      </section>
    </main>
  );
}
