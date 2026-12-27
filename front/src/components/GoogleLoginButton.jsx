import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { fetchGoogleClientId } from '../api';

// Client ID public (intégré dans le navigateur de toute façon)
const FALLBACK_CLIENT_ID = '354172596281-kegmna7ece4kq3pnd19dqfvql8futbe8.apps.googleusercontent.com';

export default function GoogleLoginButton({ redirectOnNew = false }) {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [clientId, setClientId] = useState('');
  const [ready, setReady] = useState(false);
  const btnRef = useRef(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    fetchGoogleClientId()
      .then(id => setClientId(id || FALLBACK_CLIENT_ID))
      .catch(() => setClientId(FALLBACK_CLIENT_ID));
  }, []);

  // Attendre que le script Google (accounts.google.com/gsi/client) soit chargé
  useEffect(() => {
    if (!clientId) return;
    let attempts = 0;
    const check = setInterval(() => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        clearInterval(check);
        setReady(true);
      } else if (++attempts > 50) {
        clearInterval(check);
      }
    }, 200);
    return () => clearInterval(check);
  }, [clientId]);

  useEffect(() => {
    if (!ready || initializedRef.current) return;
    initializedRef.current = true;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        setLoading(true);
        const user = await loginWithGoogle(response.credential);
        setLoading(false);
        if (user) {
          if (redirectOnNew && user.isNew) {
            navigate('/login');
          } else if (user.role === 'ADMIN') {
            navigate('/admin');
          } else {
            navigate('/');
          }
        }
      },
      auto_select: false,
    });

    if (btnRef.current) {
      window.google.accounts.id.renderButton(btnRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        width: '100%',
      });
    }
  }, [ready, clientId, loginWithGoogle, navigate, redirectOnNew]);

  return (
    <div className="w-full flex justify-center min-h-[40px]">
      {!ready && (
        <div className="w-full h-[40px] bg-gray-100 rounded-lg animate-pulse flex items-center justify-center">
          <span className="material-symbols-outlined text-slate-400 text-xl">progress_activity</span>
        </div>
      )}
      <div ref={btnRef} className="w-full flex justify-center" style={{ display: ready ? 'block' : 'none' }}>
        {loading && (
          <span className="material-symbols-outlined animate-spin text-travel-blue text-2xl">progress_activity</span>
        )}
      </div>
    </div>
  );
}
