import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

axios.defaults.withCredentials = true;
axios.defaults.baseURL = 'http://127.0.0.1:8000';

const Login = () => {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        document.title = 'Connexion Admin | RESTO PRO';
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();

        const cleanEmail = email.trim();
        const cleanPassword = password.trim();

        if (!cleanEmail || !cleanPassword) {
            setErrorMessage('Veuillez saisir votre adresse email et votre mot de passe.');
            return;
        }

        try {
            setLoading(true);
            setErrorMessage('');

            await axios.get('/sanctum/csrf-cookie');

            const rs = await axios.post('/api/login', {
                email: cleanEmail,
                password: cleanPassword,
            });

            if (rs.data?.status && rs.data?.access_token) {
                localStorage.setItem('token', rs.data.access_token);
                navigate('/', { replace: true });
            } else {
                setErrorMessage(rs.data?.message || 'Identifiants incorrects.');
            }
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                err.response?.data?.error ||
                (err.request
                    ? 'Impossible de se connecter au serveur. Vérifiez votre connexion.'
                    : 'Échec de la connexion. Veuillez réessayer.');

            setErrorMessage(typeof msg === 'string' ? msg : 'Identifiants incorrects.');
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
                        Espace Administration — Connectez-vous à votre compte
                    </p>
                </div>

                {/* Carte de connexion */}
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8">
                    <h2 className="text-xl font-bold text-slate-900 mb-6 text-center">
                        Connexion Manager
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

                    <form onSubmit={handleLogin} className="space-y-5">
                        {/* Champ Email */}
                        <div>
                            <label
                                htmlFor="admin-email"
                                className="block text-sm font-semibold text-slate-700 mb-2"
                            >
                                Adresse email
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                                    ✉️
                                </span>
                                <input
                                    id="admin-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    placeholder="admin@restaurant.com"
                                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                                />
                            </div>
                        </div>

                        {/* Champ Mot de passe */}
                        <div>
                            <label
                                htmlFor="admin-password"
                                className="block text-sm font-semibold text-slate-700 mb-2"
                            >
                                Mot de passe
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                                    🔒
                                </span>
                                <input
                                    id="admin-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-12 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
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

                        {/* Bouton Connexion */}
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-3 px-5 rounded-xl font-extrabold text-sm uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 ${
                                loading
                                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                                    : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md shadow-amber-500/20'
                            }`}
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-slate-600 border-t-transparent rounded-full animate-spin"></span>
                                    <span>Connexion en cours...</span>
                                </>
                            ) : (
                                <span>Se connecter</span>
                            )}
                        </button>

                        {/* Lien vers Connexion Serveur */}
                        <div className="pt-4 border-t border-slate-100 text-center">
                            <Link
                                to="/LoginSvr"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-amber-600 transition-colors"
                            >
                                <span>👨‍🍳</span>
                                <span>Accès Terminal Serveur (Code PIN)</span>
                            </Link>
                        </div>
                        <div className="pt-4 border-t border-slate-100 text-center">
                            <Link
                                to="/sinup"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-amber-600 transition-colors"
                            >
                                <span>L'insciption</span>
                            </Link>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default Login;