import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Loading from '../component/Loading';

axios.defaults.baseURL = 'http://127.0.0.1:8000';

const ProductCard = ({ produit, getImageUrl, onDelete, isDeleting }) => {
    const [imgError, setImgError] = useState(false);
    const imageUrl = !imgError ? getImageUrl(produit) : null;

    return (
        <div className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col justify-between">
            <div>
                {/* Visuel du produit */}
                <div className="relative h-44 w-full bg-slate-100 overflow-hidden flex items-center justify-center">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={produit.name}
                            onError={() => setImgError(true)}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                    ) : (
                        <div className="text-slate-400 flex flex-col items-center justify-center p-4 text-center">
                            <span className="text-3xl mb-1">🍽️</span>
                            <span className="text-xs font-medium">Aucune image</span>
                        </div>
                    )}

                    {/* Badge Prix */}
                    <span className="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-sm text-amber-400 font-extrabold text-sm px-3 py-1 rounded-full shadow">
                        {produit.prix} DH
                    </span>
                </div>

                {/* Infos produit */}
                <div className="p-5">
                    <h4
                        className="font-bold text-lg text-slate-900 truncate"
                        title={produit.name}
                    >
                        {produit.name}
                    </h4>
                </div>
            </div>

            {/* Actions */}
            <div className="px-5 pb-5 pt-2 flex items-center gap-2 border-t border-slate-100">
                <button
                    onClick={() => onDelete(produit.id)}
                    disabled={isDeleting}
                    className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all duration-200 ${
                        isDeleting
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white shadow-sm'
                    }`}
                >
                    <span>🗑️</span>
                    <span>{isDeleting ? 'Suppression...' : 'Supprimer'}</span>
                </button>
            </div>
        </div>
    );
};

const Product = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const [produits, setProduits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [suppression, setSuppression] = useState(null);

    useEffect(() => {
        document.title = 'Produits & Carte | RESTO PRO';

        if (!token) {
            navigate('/login');
            return;
        }

        const getProduct = async () => {
            try {
                setLoading(true);
                const response = await axios.get('/api/product', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                    withCredentials: true,
                });

                setProduits(response.data);
                setError(null);
            } catch (err) {
                console.error('Erreur lors du chargement des produits:', err);

                if (err.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }

                if (err.response) {
                    setError(err.response.data?.message || `Erreur ${err.response.status} lors du chargement.`);
                } else if (err.request) {
                    setError('Impossible de se connecter au serveur. Vérifiez votre connexion.');
                } else {
                    setError('Erreur de configuration de la requête.');
                }
            } finally {
                setLoading(false);
            }
        };

        getProduct();
    }, [token, navigate]);

    const getImageUrl = (produit) => {
        if (!produit.image_url) return null;
        if (produit.image_url.startsWith('http')) return produit.image_url;
        if (produit.image_url.startsWith('/storage')) return `http://127.0.0.1:8000${produit.image_url}`;
        return `http://127.0.0.1:8000/storage/${produit.image_url}`;
    };

    const supprimerProduit = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
            return;
        }

        setSuppression(id);

        try {
            await axios.delete(`/api/product/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                withCredentials: true,
            });

            setProduits((prev) => prev.filter((produit) => produit.id !== id));
        } catch (err) {
            console.error('Erreur lors de la suppression:', err);

            if (err.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }

            const errorMessage =
                err.response?.data?.message ||
                (err.response?.status === 404
                    ? 'Produit non trouvé.'
                    : 'Erreur lors de la suppression du produit.');

            setError(errorMessage);
        } finally {
            setSuppression(null);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">

                {/* En-tête */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
                            <span>🍽️</span> Produits & Carte
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            {produits.length} produit{produits.length > 1 ? 's' : ''} disponible{produits.length > 1 ? 's' : ''} au menu
                        </p>
                    </div>

                    <Link
                        to="/create_product"
                        className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-5 py-2.5 rounded-xl shadow-sm shadow-amber-500/20 transition-all duration-200 w-full sm:w-auto"
                    >
                        <span>➕</span>
                        <span>Ajouter un produit</span>
                    </Link>
                </div>

                {/* Message d'erreur */}
                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2.5 text-sm font-medium">
                            <span>⚠️</span>
                            <span>{error}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => window.location.reload()}
                                className="text-xs font-semibold bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg transition"
                            >
                                Réessayer
                            </button>
                            <button
                                onClick={() => setError(null)}
                                className="text-red-400 hover:text-red-700 font-bold text-lg leading-none"
                                aria-label="Fermer"
                            >
                                ×
                            </button>
                        </div>
                    </div>
                )}

                {/* État chargement */}
                {loading ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-16 flex justify-center items-center">
                        <Loading props={'Chargement des produits...'} />
                    </div>
                ) : produits.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 py-16 px-6 text-center">
                        <div className="text-4xl mb-3">🥗</div>
                        <h3 className="text-lg font-bold text-slate-800">Aucun produit trouvé</h3>
                        <p className="text-sm text-slate-500 mt-1 mb-6">
                            Commencez par ajouter un plat ou une boisson à votre carte.
                        </p>
                        <Link
                            to="/create_product"
                            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-5 py-2.5 rounded-xl transition"
                        >
                            <span>➕</span>
                            <span>Créer votre premier produit</span>
                        </Link>
                    </div>
                ) : (
                    /* Grille des produits */
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {produits.map((produit) => (
                            <ProductCard
                                key={produit.id}
                                produit={produit}
                                getImageUrl={getImageUrl}
                                onDelete={supprimerProduit}
                                isDeleting={suppression === produit.id}
                            />
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
};

export default Product;