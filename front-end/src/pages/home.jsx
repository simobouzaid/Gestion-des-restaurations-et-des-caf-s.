import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Loading from '../component/Loading';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { useNavigate } from 'react-router-dom';

axios.defaults.withCredentials = true;
axios.defaults.baseURL = 'http://127.0.0.1:8000';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Home = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const [newDataValide, setNewDataValide] = useState([]);
    const [newLabels, setNewLabels] = useState([]);
    const [prixTotal, setPrixTotal] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        document.title = 'Dashboard | RESTO PRO';

        if (!token) {
            navigate('/login');
            return;
        }

        const getChart = async () => {
            try {
                setLoading(true);
                const response = await axios.get('/api/chart', {
                    headers: {
                        Authorization: `bearer ${token}`,
                    },
                });

                const dataChart = response.data.commande || [];
                setPrixTotal(response.data.prix?.prix || 0);

                const labels = [];
                const dataValide = [];

                dataChart.forEach((item) => {
                    if (item.status === 'valider') {
                        labels.push(item.name);
                        dataValide.push(item.total);
                    }
                });

                setNewLabels(labels);
                setNewDataValide(dataValide);
            } catch (error) {
                console.error(error.response);
                if (error.response?.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        getChart();
    }, [token, navigate]);

    // Calcul automatique du produit star (le plus commandé)
    const maxVentes = newDataValide.length > 0 ? Math.max(...newDataValide) : 0;
    const topProduitIndex = newDataValide.indexOf(maxVentes);
    const topProduit = topProduitIndex !== -1 ? newLabels[topProduitIndex] : 'Aucun';

    // Configuration moderne du graphique Chart.js
    const data = {
        labels: newLabels,
        datasets: [
            {
                label: 'Commandes validées',
                data: newDataValide,
                backgroundColor: 'rgba(245, 158, 11, 0.85)', // Amber-500
                hoverBackgroundColor: '#d97706', // Amber-600
                borderRadius: 8,
                barThickness: 42,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                backgroundColor: '#0f172a', // Slate-900
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 13 },
                padding: 12,
                cornerRadius: 8,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { stepSize: 1, color: '#64748b' },
                grid: { color: '#f1f5f9' },
            },
            x: {
                ticks: { color: '#334155', font: { weight: '600' } },
                grid: { display: false },
            },
        },
    };

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                
                {/* En-tête */}
                <div className="mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
                        <span>📊</span> Tableau de Bord
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Aperçu des ventes et performances des produits validés
                    </p>
                </div>

                {loading ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-16 flex justify-center items-center">
                        <Loading props={'Chargement des statistiques...'} />
                    </div>
                ) : (
                    <>
                        {/* Cartes KPI (Indicateurs clés) */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            {/* Carte 1 : Chiffre d'affaires */}
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">Total des Ventes</p>
                                    <p className="text-3xl font-extrabold text-slate-900 mt-1">
                                        {prixTotal} <span className="text-lg font-bold text-amber-500">DH</span>
                                    </p>
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center text-2xl">
                                    💰
                                </div>
                            </div>

                            {/* Carte 2 : Produit Star */}
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">Produit le plus demandé</p>
                                    <p className="text-2xl font-bold text-slate-900 mt-1 truncate max-w-[180px]">
                                        {topProduit}
                                    </p>
                                    {maxVentes > 0 && (
                                        <p className="text-xs text-emerald-600 font-semibold mt-0.5">
                                            {maxVentes} commande{maxVentes > 1 ? 's' : ''} validée{maxVentes > 1 ? 's' : ''}
                                        </p>
                                    )}
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl">
                                    🏆
                                </div>
                            </div>

                            {/* Carte 3 : Produits actifs */}
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">Produits vendus</p>
                                    <p className="text-3xl font-extrabold text-slate-900 mt-1">
                                        {newLabels.length}
                                    </p>
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center text-2xl">
                                    🍽️
                                </div>
                            </div>
                        </div>

                        {/* Section Graphique */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-2">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">
                                        Produits les plus demandés
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Répartition par nombre de commandes au statut « validé »
                                    </p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 w-fit">
                                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                    Commandes validées
                                </span>
                            </div>

                            {newLabels.length === 0 ? (
                                <div className="py-16 text-center text-slate-400">
                                    Aucune commande validée à afficher pour le moment.
                                </div>
                            ) : (
                                <div className="h-80 sm:h-96 w-full">
                                    <Bar data={data} options={options} />
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Home;