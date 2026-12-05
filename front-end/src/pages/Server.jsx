import axios from "axios";
import React, { useEffect, useState } from "react";
import Loading from "../component/Loading";
import { Link, Navigate } from "react-router-dom";

const Server = () => {
  const token = localStorage.getItem("token");
  const [serveurs, setServeurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [suppressionId, setSuppressionId] = useState(null);
  const [authError, setAuthError] = useState(false);

  // Charger les serveurs
  useEffect(() => {
    document.title = "Serveurs & Salle | RESTO PRO";

    if (!token) {
      setAuthError(true);
      return;
    }

    const getServeurs = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/serveur", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setServeurs(res.data.serveurs || []);
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          setAuthError(true);
        }
      } finally {
        setLoading(false);
      }
    };

    getServeurs();
  }, [token]);

  // Supprimer un serveur
  const supprimerServeur = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce serveur ?")) {
      return;
    }

    try {
      setSuppressionId(id);
      await axios.delete(`/api/serveur/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setServeurs((prev) => prev.filter((srv) => srv.id !== id));
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        setAuthError(true);
      }
    } finally {
      setSuppressionId(null);
    }
  };

  if (authError) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <span>👨‍🍳</span> Serveurs & Salle
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {serveurs.length} serveur{serveurs.length > 1 ? "s" : ""} enregistré{serveurs.length > 1 ? "s" : ""} dans l'équipe
            </p>
          </div>

          <Link
            to="/createServeur"
            className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-5 py-2.5 rounded-xl shadow-sm shadow-amber-500/20 transition-all duration-200 w-full sm:w-auto"
          >
            <span>➕</span>
            <span>Ajouter un serveur</span>
          </Link>
        </div>

        {/* Contenu principal */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-16 flex justify-center items-center">
            <Loading props="Chargement de l'équipe..." />
          </div>
        ) : serveurs.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 py-16 px-6 text-center">
            <div className="text-4xl mb-3">🧑‍🍳</div>
            <h3 className="text-lg font-bold text-slate-800">Aucun serveur trouvé</h3>
            <p className="text-sm text-slate-500 mt-1 mb-6">
              Ajoutez les membres de votre équipe pour leur attribuer un code d'accès.
            </p>
            <Link
              to="/createServeur"
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-5 py-2.5 rounded-xl transition"
            >
              <span>➕</span>
              <span>Ajouter votre premier serveur</span>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {serveurs.map((srv) => {
              const isDeleting = suppressionId === srv.id;

              return (
                <div
                  key={srv.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
                >
                  {/* Profil du serveur */}
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-slate-900 text-amber-400 font-extrabold text-xl flex items-center justify-center uppercase shrink-0 shadow-sm">
                      {srv.name?.charAt(0) || "S"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4
                        className="text-slate-900 font-bold text-lg truncate"
                        title={srv.name}
                      >
                        {srv.name}
                      </h4>
                      <div className="mt-1.5 inline-flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-lg text-xs">
                        <span className="text-slate-500 font-medium">Code :</span>
                        <span className="font-mono font-bold text-slate-800 tracking-wider">
                          {srv.code}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Boutons d'action */}
                  <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-100">
                    <Link
                      to={`/updateServeur/${srv.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 px-3 rounded-xl transition-colors"
                    >
                      <span>✏️</span>
                      <span>Modifier</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => supprimerServeur(srv.id)}
                      disabled={isDeleting}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2.5 px-3 rounded-xl transition-all duration-200 ${
                        isDeleting
                          ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                          : "bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white"
                      }`}
                    >
                      <span>🗑️</span>
                      <span>{isDeleting ? "Suppression..." : "Supprimer"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default Server;