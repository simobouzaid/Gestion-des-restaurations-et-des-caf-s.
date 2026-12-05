import axios from 'axios';
import React, { useEffect, useMemo, useState } from 'react';
import Loading from '../component/Loading';

const Comand = () => {
    const [commands, setCommands] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);
    const [suppression, setSuppression] = useState(null);
    const token = localStorage.getItem('token');

    // États pour le calcul journalier par serveur et par date
    const todayISO = new Date().toISOString().split('T')[0]; // Format YYYY-MM-DD
    const [selectedServeur, setSelectedServeur] = useState("");
    const [selectedDate, setSelectedDate] = useState(todayISO);

    useEffect(() => {
        document.title = 'Les Commandes | RESTO PRO';

        const getCommande = async () => {
            try {
                setLoading(true);
                const response = await axios.get('/api/commande', {
                    headers: {
                        Authorization: `bearer ${token}`
                    }
                });
                setCommands(response.data);
            } catch (error) {
                console.error(error.response);
            } finally {
                setLoading(false);
            }
        };
        getCommande();
    }, [token]);

    const handleDelete = async (idCommand) => {
        try {
            setSuppression(idCommand);
            await axios.delete(`/api/commande/${idCommand}`, {
                headers: {
                    Authorization: `bearer ${token}`
                }
            });
            setCommands((prev) => prev.filter((cmd) => cmd.id !== idCommand));
        } catch (error) {
            console.error(error.response);
        } finally {
            setSuppression(null);
        }
    };

    // Extraction automatique de la liste unique des serveurs présents dans les commandes
    const uniqueServeurs = useMemo(() => {
        const names = commands
            .map((c) => c.get_serveur?.name)
            .filter(Boolean);
        return [...new Set(names)].sort((a, b) => a.localeCompare(b));
    }, [commands]);

    // Helper pour extraire YYYY-MM-DD en heure locale depuis created_at
    const getLocalDateISO = (dateString) => {
        const d = new Date(dateString);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Calcul de la somme journalière selon le serveur et la date choisis
    const dailyStats = useMemo(() => {
        const matchingCommands = commands.filter((cmd) => {
            const matchServeur =
                !selectedServeur || cmd.get_serveur?.name === selectedServeur;
            const matchDate =
                !selectedDate || getLocalDateISO(cmd.created_at) === selectedDate;
            return matchServeur && matchDate;
        });

        const totalPrix = matchingCommands.reduce((sum, cmd) => {
            const prix = parseFloat(cmd.get_product?.prix || 0);
            const quantite = parseInt(cmd.total || 1, 10);
            return sum + prix * quantite;
        }, 0);

        return {
            totalPrix,
            count: matchingCommands.length,
        };
    }, [commands, selectedServeur, selectedDate]);

    // Filtrage dynamique du tableau (recherche texte + filtre serveur/date si actifs)
    const filteredCommands = commands.filter((item) => {
        const query = searchTerm.toLowerCase();
        const productName = item.get_product?.name?.toLowerCase() || "";
        const serveurName = item.get_serveur?.name?.toLowerCase() || "";
        const matchText = productName.includes(query) || serveurName.includes(query);

        const matchServeur =
            !selectedServeur || item.get_serveur?.name === selectedServeur;
        const matchDate =
            !selectedDate || getLocalDateISO(item.created_at) === selectedDate;

        return matchText && matchServeur && matchDate;
    });

    // Formatage propre de la date et de l'heure
    const formatDateTime = (dateString) => {
        const d = new Date(dateString);
        const date = d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
        const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        return { date, time };
    };

    // Badge de couleur selon le statut de la commande
    const getStatusBadge = (status) => {
        const s = status?.toLowerCase() || "";
        if (s.includes("pay") || s.includes("termin") || s.includes("livr") || s.includes("valid")) {
            return "bg-emerald-100 text-emerald-800 border-emerald-200";
        }
        if (s.includes("annul")) {
            return "bg-red-100 text-red-800 border-red-200";
        }
        return "bg-amber-100 text-amber-800 border-amber-200";
    };

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">

                {/* En-tête de la page + Barre de recherche */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
                            <span>🧾</span> Gestion des Commandes
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            {filteredCommands.length} commande{filteredCommands.length > 1 ? 's' : ''} affichée{filteredCommands.length > 1 ? 's' : ''}
                        </p>
                    </div>

                    {/* Champ de recherche moderne */}
                    <div className="relative w-full md:w-80">
                        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                            🔍
                        </span>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Rechercher produit ou serveur..."
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                        />
                    </div>
                </div>

                {/* NOUVELLE SECTION : Calculatrice Recette Journalière par Serveur & Date */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 mb-6">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                        
                        {/* Filtres Serveur & Date */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 flex-1">
                            {/* Choix du serveur */}
                            <div>
                                <label
                                    htmlFor="select-serveur"
                                    className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
                                >
                                    👨‍🍳 Nom du Serveur
                                </label>
                                <select
                                    id="select-serveur"
                                    value={selectedServeur}
                                    onChange={(e) => setSelectedServeur(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                                >
                                    <option value="">Tous les serveurs</option>
                                    {uniqueServeurs.map((srvName) => (
                                        <option key={srvName} value={srvName}>
                                            {srvName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Choix de la date */}
                            <div>
                                <label
                                    htmlFor="select-date"
                                    className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
                                >
                                    📅 Date des commandes
                                </label>
                                <input
                                    id="select-date"
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                                />
                            </div>

                            {/* Boutons rapides */}
                            <div className="flex items-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedDate(todayISO)}
                                    className="flex-1 px-3 py-2.5 rounded-xl text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition"
                                >
                                    Aujourd'hui
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedServeur("");
                                        setSelectedDate("");
                                    }}
                                    className="flex-1 px-3 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                                >
                                    Tout afficher
                                </button>
                            </div>
                        </div>

                        {/* Carte Résultat : Somme totale calculée */}
                        <div className="bg-slate-900 text-white rounded-2xl px-6 py-4 flex items-center justify-between gap-6 shrink-0 shadow-md">
                            <div>
                                <p className="text-xs text-slate-400 font-medium">
                                    Recette {selectedServeur ? `de ${selectedServeur}` : 'totale'}{' '}
                                    {selectedDate
                                        ? `le ${new Date(selectedDate + 'T00:00:00').toLocaleDateString('fr-FR')}`
                                        : '(toutes dates)'}
                                </p>
                                <p className="text-2xl sm:text-3xl font-extrabold text-amber-400 mt-0.5">
                                    {dailyStats.totalPrix.toFixed(2)}{' '}
                                    <span className="text-sm font-bold text-white">DH</span>
                                </p>
                            </div>

                            <div className="text-right border-l border-slate-700 pl-5">
                                <span className="block text-xl font-extrabold text-white">
                                    {dailyStats.count}
                                </span>
                                <span className="text-[11px] uppercase tracking-wider text-slate-400">
                                    Cmd{dailyStats.count > 1 ? 's' : ''}
                                </span>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Conteneur du tableau */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-900 text-slate-200 text-xs uppercase tracking-wider">
                                    <th className="px-6 py-4 font-semibold">Produit</th>
                                    <th className="px-6 py-4 font-semibold">Prix</th>
                                    <th className="px-6 py-4 font-semibold">Date & Heure</th>
                                    <th className="px-6 py-4 font-semibold">Serveur</th>
                                    <th className="px-6 py-4 font-semibold text-center">Statut</th>
                                    <th className="px-6 py-4 font-semibold text-right">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200 text-sm">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center">
                                            <div className="flex justify-center items-center">
                                                <Loading props={'Chargement des commandes...'} />
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredCommands.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-slate-500">
                                            <p className="text-lg font-medium text-slate-700">Aucune commande trouvée</p>
                                            <p className="text-xs mt-1">
                                                Essayez de changer le serveur, la date ou cliquez sur « Tout afficher ».
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredCommands.map((command) => {
                                        const { date, time } = formatDateTime(command.created_at);
                                        const isDeleting = suppression === command.id;

                                        return (
                                            <tr
                                                key={command.id}
                                                className="hover:bg-amber-50/50 transition-colors duration-150"
                                            >
                                                {/* Produit */}
                                                <td className="px-6 py-4 font-semibold text-slate-900">
                                                    {command.get_product?.name}
                                                </td>

                                                {/* Prix */}
                                                <td className="px-6 py-4 font-bold text-amber-600 whitespace-nowrap">
                                                    {command.get_product?.prix} DH
                                                </td>

                                                {/* Date & Heure */}
                                                <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                                                    <span className="font-medium text-slate-800">{date}</span>
                                                    <span className="mx-1.5 text-slate-300">|</span>
                                                    <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                                                        {time}
                                                    </span>
                                                </td>

                                                {/* Serveur */}
                                                <td className="px-6 py-4 text-slate-700">
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center uppercase">
                                                            {command.get_serveur?.name?.charAt(0) || "S"}
                                                        </span>
                                                        <span>{command.get_serveur?.name}</span>
                                                    </div>
                                                </td>

                                                {/* Statut */}
                                                <td className="px-6 py-4 text-center whitespace-nowrap">
                                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(command.status)}`}>
                                                        {command.status}
                                                    </span>
                                                </td>

                                                {/* Action */}
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <button
                                                        onClick={() => handleDelete(command.id)}
                                                        disabled={isDeleting}
                                                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
                                                            isDeleting
                                                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                                                : 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white shadow-sm'
                                                        }`}
                                                    >
                                                        <span>🗑️</span>
                                                        <span>{isDeleting ? 'Suppression...' : 'Supprimer'}</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Comand;