import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Loading from '../component/Loading';
import AlertSuccess from './AlertSuccess';

function ServeurUpdate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [serveur, setServeur] = useState({
    nameServeur: '',
    code: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const timersRef = useRef([]);

  useEffect(() => {
    document.title = 'Modifier un Serveur | RESTO PRO';

    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    const fetchServeur = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/serveur/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const srvData = Array.isArray(res.data.serveur)
          ? res.data.serveur[0]
          : res.data.serveur;

        setServeur({
          nameServeur: srvData?.name || '',
          code: srvData?.code || '',
        });
        setErrorMessage('');
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login', { replace: true });
          return;
        }
        setErrorMessage(
          err.response?.data?.message || 'Impossible de charger les informations du serveur.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchServeur();

    return () => {
      timersRef.current.forEach((timerId) => clearTimeout(timerId));
    };
  }, [token, id, navigate]);

  const handleNameChange = (e) => {
    const val = e.target.value;
    setServeur((prev) => ({ ...prev, nameServeur: val }));

    if (val.trim().length === 0) {
      setErrorMessage('Le nom du serveur est obligatoire.');
    } else if (errorMessage === 'Le nom du serveur est obligatoire.') {
      setErrorMessage('');
    }
  };

  const handleCodeChange = (e) => {
    const val = e.target.value;
    setServeur((prev) => ({ ...prev, code: val }));

    if (val.trim().length === 0) {
      setErrorMessage('Le code du serveur est obligatoire.');
    } else if (
      errorMessage === 'Le code du serveur est obligatoire.'
    ) {
      setErrorMessage('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!serveur.nameServeur.trim()) {
      setErrorMessage('Veuillez saisir le nom du serveur.');
      return;
    }

    if (!serveur.code.trim()) {
      setErrorMessage('Veuillez saisir le code du serveur.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage('');

      await axios.put(
        `/api/serveur/${id}`,
        {
          name: serveur.nameServeur.trim(),
          code: serveur.code.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setShowAlert(true);

      const alertTimer = setTimeout(() => setShowAlert(false), 1500);
      const navTimer = setTimeout(() => navigate('/Server'), 2000);
      timersRef.current.push(alertTimer, navTimer);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login', { replace: true });
        return;
      }

      setErrorMessage(
        err.response?.data?.message ||
          'Une erreur est survenue lors de la mise à jour du serveur.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">

        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <span>✏️</span> Mise à jour du Serveur
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Modifiez les informations et le code d'accès du membre de l'équipe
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

        {/* Alerte succès */}
        {showAlert && (
          <div className="mb-6">
            <AlertSuccess value="Mise à jour effectuée avec succès !" />
          </div>
        )}

        {/* Conteneur formulaire */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 flex justify-center items-center">
            <Loading props="Chargement des données du serveur..." />
          </div>
        ) : (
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
                {/* Champ Nom */}
                <div>
                  <label
                    htmlFor="nameServeur"
                    className="block text-sm font-semibold text-slate-700 mb-2"
                  >
                    Nom du serveur
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                      👨‍🍳
                    </span>
                    <input
                      id="nameServeur"
                      type="text"
                      value={serveur.nameServeur}
                      onChange={handleNameChange}
                      placeholder="Ex : Youssef"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                    />
                  </div>
                </div>

                {/* Champ Code */}
                <div>
                  <label
                    htmlFor="codeServeur"
                    className="block text-sm font-semibold text-slate-700 mb-2"
                  >
                    Code d'accès
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                      🔑
                    </span>
                    <input
                      id="codeServeur"
                      type="password"
                      value={serveur.code}
                      onChange={handleCodeChange}
                      placeholder="Code serveur"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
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
                  <span>💾</span>
                  <span>{submitting ? 'Mise à jour...' : 'Mettre à jour'}</span>
                </button>
              </div>
            </form>

          </div>
        )}

      </div>
    </div>
  );
}

export default ServeurUpdate;