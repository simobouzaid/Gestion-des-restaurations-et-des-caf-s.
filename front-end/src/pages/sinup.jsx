import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

axios.defaults.withCredentials = true;
axios.defaults.baseURL = 'http://127.0.0.1:8000';

const Sinup = () => {
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        document.title = 'Inscription | RESTO PRO';
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const cleanName = name.trim();
        const cleanEmail = email.trim();

        if (!cleanName || !cleanEmail || !password) {
            setErrorMessage('Veuillez remplir tous les champs obligatoires.');
            return;
        }

        if (password.length < 6) {
            setErrorMessage('Le mot de passe doit contenir au moins 6 caractères.');
            return;
        }


        try {
            setLoading(true);
            setErrorMessage('');

            // await axios.get('/sanctum/csrf-cookie');

             await axios.post('/api/register', {
                name: cleanName,
                email: cleanEmail,
                password: password,
            });
               navigate('/login');
         
        } catch (err) {
            const laravelErrors = err.response?.data?.errors;
            const firstValidationError = laravelErrors
                ? Object.values(laravelErrors).flat()[0]
                : null;

            const msg =
                firstValidationError ||
                err.response?.data?.message ||
                (err.request
                    ? 'Impossible de se connecter au serveur. Vérifiez votre connexion.'
                    : "Une erreur est survenue lors de l'inscription.");

            setErrorMessage(msg);
        } finally {
            setLoading(false);
        }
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
                        LAS<span className="text-amber-500">VEGAS</span>
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Créez votre compte Administrateur
                    </p>
                </div>

                {/* Carte d'inscription */}
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8">
                    <h2 className="text-xl font-bold text-slate-900 mb-6 text-center">
                        Inscription Manager
                    </h2>

                    {/* Message d'erreur */}
                    {errorMessage && (
                        <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between gap-2">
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

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Nom complet */}
                        <div>
                            <label
                                htmlFor="signup-name"
                                className="block text-sm font-semibold text-slate-700 mb-1.5"
                            >
                                Nom complet
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                                    👤
                                </span>
                                <input
                                    id="signup-name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    placeholder="Ex : Mohamed Alami"
                                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                                />
                            </div>
                        </div>

                        {/* Adresse email */}
                        <div>
                            <label
                                htmlFor="signup-email"
                                className="block text-sm font-semibold text-slate-700 mb-1.5"
                            >
                                Adresse email
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                                    ✉️
                                </span>
                                <input
                                    id="signup-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    placeholder="manager@restaurant.com"
                                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                                />
                            </div>
                        </div>

                        {/* Mot de passe */}
                        <div>
                            <label
                                htmlFor="signup-password"
                                className="block text-sm font-semibold text-slate-700 mb-1.5"
                            >
                                Mot de passe
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                                    🔒
                                </span>
                                <input
                                    id="signup-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-14 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800"
                                >
                                    {showPassword ? 'Masquer' : 'Voir'}
                                </button>
                            </div>
                        </div>

                        {/* Confirmation mot de passe */}
                       

                        {/* Bouton d'inscription */}
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-3 px-5 mt-2 rounded-xl font-extrabold text-sm uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 ${
                                loading
                                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                                    : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md shadow-amber-500/20'
                            }`}
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-slate-600 border-t-transparent rounded-full animate-spin"></span>
                                    <span>Création du compte...</span>
                                </>
                            ) : (
                                <span>S'inscrire</span>
                            )}
                        </button>

                        {/* Lien vers Connexion */}
                        <div className="pt-4 border-t border-slate-100 text-center">
                            <p className="text-xs text-slate-500">
                                Vous avez déjà un compte ?{' '}
                                <Link
                                    to="/login"
                                    className="font-bold text-amber-600 hover:text-amber-700 transition-colors"
                                >
                                    Se connecter
                                </Link>
                            </p>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default Sinup;