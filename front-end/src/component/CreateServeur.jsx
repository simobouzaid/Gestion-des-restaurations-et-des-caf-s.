import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const CreateServeur = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Ajouter un Serveur | RESTO PRO';

    if (!token) {
      navigate('/login', { replace: true });
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanCode = code.trim();

    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    if (!cleanName || !cleanCode) {
      setErrorMessage('Veuillez renseigner le nom et le code du serveur.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage('');

      await axios.post(
        '/api/serveur',
        {
          name: cleanName,
          code: cleanCode,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      navigate('/Server');
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login', { replace: true });
        return;
      }

      const laravelErrors = err.response?.data?.errors;
      const firstValidationError = laravelErrors
        ? Object.values(laravelErrors).flat()[0]
        : null;

      setErrorMessage(
        firstValidationError ||
          err.response?.data?.message ||
          "Une erreur est survenue lors de l'ajout du serveur."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">

        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <span>👨‍🍳</span> Nouveau Serveur
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Ajoutez un membre de l'équipe et attribuez-lui un code d'accès
            </p>
          </div>

          <Link
            to="/Server"
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-700 font-semibold px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm transition-colors text-sm w-full sm:w-auto"
          >
            <span>←</span>
            <span>Retour aux serveurs</span>
          </Link>
        </div>

        {/* Carte du formulaire */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">

          {/* Message d'erreur */}
          {errorMessage && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3.5 rounded-xl flex items-center justify-between gap-3 text-sm font-medium">
              <div className="flex items-center gap-2">
                <span>⚠️</span>
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage('')}
                className="text-red-400 hover:text-red-700 font-bold text-lg leading-none"
                aria-label="Fermer"
              >
                ×
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Nom et prénom */}
              <div>
                <label
                  htmlFor="serveurName"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Nom et prénom <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    👤
                  </span>
                  <input
                    id="serveurName"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex : Karim Benali"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                  />
                </div>
              </div>

              {/* Code du serveur */}
              <div>
                <label
                  htmlFor="serveurCode"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Code du serveur <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    🔑
                  </span>
                  <input
                    id="serveurCode"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Ex : SRV-01"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                  />
                </div>
              </div>
            </div>

            {/* Boutons */}
            <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
              <Link
                to="/Server"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Annuler
              </Link>

              <button
                type="submit"
                disabled={submitting}
                className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  submitting
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm shadow-amber-500/20'
                }`}
              >
                <span>➕</span>
                <span>{submitting ? 'Ajout en cours...' : 'Ajouter le serveur'}</span>
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
};

export default CreateServeur;