import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Loading from './../../component/Loading';

const PIN_LENGTH = 4;

const LoginSvr = () => {
  const navigate = useNavigate();

  const [codeSvr, setCodeSvr] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = 'Connexion Serveur | RESTO PRO';
  }, []);

  const authenticateServeur = async (codeToVerify) => {
    if (codeToVerify.length !== PIN_LENGTH) {
      setErrorMessage('Le code serveur doit contenir exactement 4 chiffres.');
      return;
    }

    try {
      setLoading(true);
      setErrorMessage('');

      const response = await axios.post('/api/loginSvr', {
        code: codeToVerify,
      });

      if (response.data?.status) {
        localStorage.setItem('tokenSvr', response.data.tokenSvr);
        localStorage.setItem('idSvr', response.data.serveur.id);
        localStorage.setItem('nameSvr', response.data.serveur.name);
        localStorage.setItem('codeSvr', codeToVerify);
        navigate('/HomeService', { replace: true });
      } else {
        setErrorMessage(response.data?.msg || 'Code serveur incorrect.');
        setCodeSvr('');
      }
    } catch (err) {
      const msg =
        err.response?.data?.msg ||
        err.response?.data?.message ||
        'Erreur de connexion au serveur. Réessayez.';
      setErrorMessage(msg);
      setCodeSvr('');
    } finally {
      setLoading(false);
    }
  };

  // Accepte uniquement les chiffres (0-9) et limite à 4 caractères
  const handleCodeChange = (e) => {
    const onlyDigits = e.target.value.replace(/\D/g, '').slice(0, PIN_LENGTH);
    setCodeSvr(onlyDigits);
    if (errorMessage) setErrorMessage('');

    if (onlyDigits.length === PIN_LENGTH) {
      authenticateServeur(onlyDigits);
    }
  };

  // Pavé numérique tactile limité à 4 chiffres
  const handleKeypadPress = (digit) => {
    if (loading || codeSvr.length >= PIN_LENGTH) return;
    const nextValue = codeSvr + digit;
    setCodeSvr(nextValue);
    if (errorMessage) setErrorMessage('');

    if (nextValue.length === PIN_LENGTH) {
      authenticateServeur(nextValue);
    }
  };

  const handleBackspace = () => {
    if (loading) return;
    setCodeSvr((prev) => prev.slice(0, -1));
    if (errorMessage) setErrorMessage('');
  };

  const handleClear = () => {
    if (loading) return;
    setCodeSvr('');
    setErrorMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    authenticateServeur(codeSvr);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center px-4 py-8">
      <div className="w-full max-w-md">

        {/* En-tête Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 text-2xl font-extrabold shadow-lg shadow-amber-500/20 mb-3">
            🍴
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-wide">
            RESTO<span className="text-amber-500">PRO</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Terminal Serveur — Entrez votre code à 4 chiffres
          </p>
        </div>

        {/* Carte de connexion */}
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8">
          {loading ? (
            <Loading props="Vérification du code serveur..." />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Message d'erreur */}
              {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span>⚠️</span>
                    <span>{errorMessage}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setErrorMessage('')}
                    className="text-red-400 hover:text-red-700 font-bold text-lg leading-none"
                  >
                    ×
                  </button>
                </div>
              )}

              {/* Indicateurs visuels PIN (4 pastilles) */}
              <div className="flex justify-center gap-3 py-1">
                {[0, 1, 2, 3].map((idx) => {
                  const filled = idx < codeSvr.length;
                  return (
                    <span
                      key={idx}
                      className={`w-4 h-4 rounded-full transition-all duration-150 ${
                        filled
                          ? 'bg-amber-500 scale-110 shadow-sm shadow-amber-500/40'
                          : 'bg-slate-200'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Champ de saisie strict 4 chiffres */}
              <div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 pointer-events-none">
                    🔑
                  </span>
                  <input
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]{4}"
                    value={codeSvr}
                    onChange={handleCodeChange}
                    maxLength={PIN_LENGTH}
                    placeholder="••••"
                    autoFocus
                    className={`w-full pl-11 pr-4 py-3 text-center text-2xl font-mono tracking-[0.5em] rounded-xl border bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 transition ${
                      errorMessage
                        ? 'border-red-400 focus:ring-red-500 text-red-700'
                        : 'border-slate-300 focus:ring-amber-500 focus:border-amber-500 text-slate-900'
                    }`}
                  />
                </div>
                <p className="text-center text-xs text-slate-400 mt-1.5">
                  {codeSvr.length} / {PIN_LENGTH} chiffres
                </p>
              </div>

              {/* Pavé numérique tactile */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleKeypadPress(num)}
                    className="py-3 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-900 font-bold text-lg transition"
                  >
                    {num}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleClear}
                  className="py-3 rounded-xl bg-red-50 hover:bg-red-100 active:scale-95 text-red-600 font-bold text-xs uppercase tracking-wider transition"
                >
                  Vider
                </button>

                <button
                  type="button"
                  onClick={() => handleKeypadPress('0')}
                  className="py-3 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-900 font-bold text-lg transition"
                >
                  0
                </button>

                <button
                  type="button"
                  onClick={handleBackspace}
                  className="py-3 rounded-xl bg-slate-200 hover:bg-slate-300 active:scale-95 text-slate-800 font-bold text-base transition"
                  title="Effacer un chiffre"
                >
                  ⌫
                </button>
              </div>

              {/* Bouton de validation */}
              <button
                type="submit"
                disabled={codeSvr.length !== PIN_LENGTH}
                className={`w-full py-3.5 px-5 rounded-xl font-extrabold text-sm uppercase tracking-wider transition-all duration-200 ${
                  codeSvr.length === PIN_LENGTH
                    ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                Se connecter
              </button>

              {/* Lien vers connexion Admin */}
              <div className="pt-3 border-t border-slate-100 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-amber-600 transition-colors"
                >
                  <span>🔐</span>
                  <span>Accès Administration (Manager)</span>
                </Link>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
};

export default LoginSvr;