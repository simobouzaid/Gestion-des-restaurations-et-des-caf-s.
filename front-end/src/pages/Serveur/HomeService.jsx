import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Loading from './../../component/Loading';
import AlertSuccess from './../../component/AlertSuccess';

const CATEGORIES = [
  { id: 'tacos', label: 'Tacos', icon: '🌮' },
  { id: 'pizza', label: 'Pizza', icon: '🍕' },
  { id: 'the', label: 'Thé', icon: '🍵' },
  { id: 'caffe', label: 'Café', icon: '☕' },
  { id: 'boisson', label: 'Boisson', icon: '🥤' },
  { id: 'autre', label: 'Autre', icon: '🍽️' },
];

const HomeService = () => {
  const navigate = useNavigate();
  const idSvr = localStorage.getItem('idSvr');
  const tokenSvr = localStorage.getItem('tokenSvr');
  const codeSvr = localStorage.getItem('codeSvr');

  const [nameOfServeur, setNameOfServeur] = useState('');
  const [selectedType, setSelectedType] = useState('tacos');
  const [produits, setProduits] = useState([]);
  const [cmd, setCommande] = useState([]);

  const [loadingProduits, setLoadingProduits] = useState(false);
  const [loadingCommande, setLoadingCommande] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  // Gestion propre des URLs d'images (évite de doubler http://127.0.0.1:8000)
  const resolveImageUrl = (rawUrl) => {
    if (!rawUrl) return null;
    if (rawUrl.startsWith('http')) return rawUrl;
    return `http://127.0.0.1:8000/${rawUrl.replace(/^\/+/, '')}`;
  };

  // Charger les commandes en cours du serveur
  const fetchCommandes = useCallback(async () => {
    if (!idSvr || !tokenSvr) return;

    try {
      const response = await axios.post(
        '/api/getCommande',
        { idSvr },
        {
          headers: {
            Authorization: `Bearer ${tokenSvr}`,
          },
        }
      );
      setCommande(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Erreur chargement commandes:', error);
    } finally {
      setLoadingCommande(false);
    }
  }, [idSvr, tokenSvr]);

  // Charger les produits d'une catégorie
  const getProduit = useCallback(
    async (type) => {
      if (!idSvr || !tokenSvr) return;

      setSelectedType(type);
      setLoadingProduits(true);

      try {
        const response = await axios.get(`/api/produits/${idSvr}/${type}`, {
          headers: {
            Authorization: `Bearer ${tokenSvr}`,
          },
        });

        if (response.data?.status) {
          setProduits(response.data.produits || []);
        } else {
          setProduits([]);
        }
      } catch (error) {
        console.error('Erreur chargement produits:', error);
        setProduits([]);
      } finally {
        setLoadingProduits(false);
      }
    },
    [idSvr, tokenSvr]
  );

  // Initialisation et vérification de connexion serveur
  useEffect(() => {
    document.title = 'Espace Service | RESTO PRO';

    if (!codeSvr || !tokenSvr || !idSvr) {
      navigate('/LoginSvr', { replace: true });
      return;
    }

    setNameOfServeur(localStorage.getItem('nameSvr') || 'Serveur');
    fetchCommandes();
    getProduit('tacos');
  }, [codeSvr, tokenSvr, idSvr, navigate, fetchCommandes, getProduit]);

  // Déconnexion serveur
  const logout = async () => {
    try {
      const response = await axios.get('/api/logOutServeur', {
        headers: {
          Authorization: `Bearer ${tokenSvr}`,
        },
      });

      if (response.data?.status) {
        localStorage.removeItem('codeSvr');
        localStorage.removeItem('tokenSvr');
        localStorage.removeItem('idSvr');
        localStorage.removeItem('nameSvr');
        navigate('/LoginSvr', { replace: true });
      } else {
        alert('Erreur lors de la déconnexion.');
      }
    } catch (error) {
      console.error('Erreur déconnexion:', error);
      alert('Erreur de connexion au serveur.');
    }
  };

  // Ajouter un produit à la commande
  const commander = async (idProduit) => {
    try {
      setActionLoading(true);
      await axios.post(
        '/api/Commande',
        { idProduit, idSvr },
        {
          headers: {
            Authorization: `Bearer ${tokenSvr}`,
          },
        }
      );
      await fetchCommandes();
    } catch (error) {
      console.error('Erreur ajout commande:', error);
    } finally {
      setActionLoading(false);
    }
  };

  // Supprimer un article de la commande
  const supprimerCommand = async (idProduit) => {
    try {
      setActionLoading(true);
      await axios.delete(`/api/Commande/${idProduit}/${idSvr}`, {
        headers: {
          Authorization: `Bearer ${tokenSvr}`,
        },
      });
      await fetchCommandes();
    } catch (error) {
      console.error('Erreur suppression commande:', error);
    } finally {
      setActionLoading(false);
    }
  };

  // Valider toute la commande
  const validerCommande = async () => {
    try {
      setActionLoading(true);
      const response = await axios.put(
        '/api/validerCommande',
        { idSvr },
        {
          headers: {
            Authorization: `Bearer ${tokenSvr}`,
          },
        }
      );

      if (!response.data?.status) {
        alert('Erreur lors de la validation de la commande.');
        return;
      }

      setShowAlert(true);
      setTimeout(() => setShowAlert(false), 3000);
      await fetchCommandes();
    } catch (error) {
      console.error('Erreur validation commande:', error);
    } finally {
      setActionLoading(false);
    }
  };

  // Calcul du montant total du ticket en cours
  const montantTotal = cmd.reduce((acc, item) => {
    const prix = Number(item.get_product?.prix || 0);
    const qte = Number(item.total || 1);
    return acc + prix * qte;
  }, 0);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-slate-100">

      {/* Barre supérieure du Serveur */}
      <header className="bg-slate-900 text-white px-4 sm:px-6 py-3.5 shadow-md border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-extrabold flex items-center justify-center text-lg shadow">
            👨‍🍳
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Espace Prise de Commande</p>
            <h1 className="text-base sm:text-lg font-bold tracking-wide">
              Bonjour, <span className="text-amber-400">{nameOfServeur}</span>
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-600 hover:text-white transition-all duration-200"
        >
          <span>🚪</span>
          <span>Déconnexion</span>
        </button>
      </header>

      {/* Zone principale Split-Screen POS */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">

        {/* COLONNE GAUCHE : Ticket / Commandes en cours */}
        <section className="w-full lg:w-5/12 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col lg:h-full">
          {/* En-tête Ticket */}
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>🧾</span> Ticket en cours
              </h2>
              <p className="text-xs text-slate-500">
                {cmd.length} article{cmd.length > 1 ? 's' : ''} sélectionné{cmd.length > 1 ? 's' : ''}
              </p>
            </div>

            {actionLoading && (
              <span className="text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full animate-pulse">
                Mise à jour...
              </span>
            )}
          </div>

          {/* Alerte de validation */}
          {showAlert && (
            <div className="px-5 pt-4">
              <AlertSuccess value="✅ La commande a été validée avec succès !" />
            </div>
          )}

          {/* Liste des articles commandés */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            {loadingCommande ? (
              <Loading props="Chargement du ticket..." />
            ) : cmd.length === 0 ? (
              <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center text-slate-400 p-6">
                <span className="text-4xl mb-2">🛒</span>
                <p className="text-base font-semibold text-slate-600">Aucune commande en cours</p>
                <p className="text-xs mt-1">
                  Sélectionnez des produits à droite pour démarrer une commande.
                </p>
              </div>
            ) : (
              cmd.map((cmdItem, index) => {
                const produit = cmdItem.get_product;
                const imgSrc = resolveImageUrl(produit?.image_url);
                const prixUnitaire = Number(produit?.prix || 0);
                const quantite = Number(cmdItem.total || 1);

                return (
                  <div
                    key={cmdItem.id || `${cmdItem.produit_id}-${index}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-sm transition"
                  >
                    {/* Miniature + Infos */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-14 h-14 rounded-xl bg-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={produit?.name || 'Produit'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <span className="text-xl">🍽️</span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-sm text-slate-900 truncate">
                          {produit?.name || 'Produit inconnu'}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 text-xs">
                          <span className="text-slate-500">{prixUnitaire} DH</span>
                          <span className="bg-slate-900 text-amber-400 font-bold px-2 py-0.5 rounded-md">
                            × {quantite}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Sous-total + Bouton Supprimer */}
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-extrabold text-sm text-slate-900">
                        {(prixUnitaire * quantite).toFixed(2)} DH
                      </span>

                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => supprimerCommand(cmdItem.produit_id)}
                        title="Supprimer cet article"
                        className="w-9 h-9 rounded-xl bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white flex items-center justify-center transition disabled:opacity-50"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pied de Ticket : Total + Bouton Valider */}
          {cmd.length > 0 && (
            <div className="p-4 sm:p-5 bg-slate-900 text-white border-t border-slate-800 shrink-0">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-slate-300 font-medium">Total à payer</span>
                <span className="text-2xl font-extrabold text-amber-400">
                  {montantTotal.toFixed(2)} DH
                </span>
              </div>

              <button
                type="button"
                disabled={actionLoading}
                onClick={validerCommande}
                className="w-full py-3.5 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-base shadow-lg shadow-emerald-500/20 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>✅</span>
                <span>Valider la commande</span>
              </button>
            </div>
          )}
        </section>

        {/* COLONNE DROITE : Catégories & Grille de Produits */}
        <section className="w-full lg:w-7/12 flex flex-col lg:h-full bg-slate-100">
          {/* Barre de catégories tactiles */}
          <div className="p-4 bg-white border-b border-slate-200 shrink-0">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => {
                const isSelected = selectedType === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => getProduit(cat.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-200 ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/30'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grille des produits */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {loadingProduits ? (
              <Loading props="Chargement de la carte..." />
            ) : !produits || produits.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                <div className="text-4xl mb-2">🍽️</div>
                <p className="text-base font-bold text-slate-800">
                  Aucun produit dans cette catégorie
                </p>
                <p className="text-xs mt-1">
                  Choisissez une autre catégorie ci-dessus.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {produits.map((produit) => {
                  const imgSrc = resolveImageUrl(produit.image_url);

                  return (
                    <div
                      key={produit.id}
                      className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        {/* Visuel produit */}
                        <div className="relative h-32 w-full bg-slate-100 flex items-center justify-center overflow-hidden">
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={produit.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <span className="text-3xl">🍽️</span>
                          )}

                          <span className="absolute top-2 right-2 bg-slate-900/90 text-amber-400 font-extrabold text-xs px-2.5 py-1 rounded-full shadow">
                            {produit.prix} DH
                          </span>
                        </div>

                        {/* Nom du produit */}
                        <div className="p-3">
                          <h3
                            className="font-bold text-sm text-slate-900 line-clamp-2"
                            title={produit.name}
                          >
                            {produit.name}
                          </h3>
                        </div>
                      </div>

                      {/* Bouton Commander tactile */}
                      <div className="p-3 pt-0">
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => commander(produit.id)}
                          className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          <span>➕</span>
                          <span>Commander</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
};

export default HomeService;