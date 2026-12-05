import { Link, useLocation } from "react-router-dom";

const NavigationMenu = () => {
    const location = useLocation();

    // Liste des liens principaux pour un code plus propre et maintenable
    const navItems = [
        { path: "/", label: "Accueil", icon: "🏠" },
        { path: "/Comand", label: "Commandes", icon: "🧾" },
        { path: "/product", label: "Produits & Carte", icon: "🍽️" },
        { path: "/Server", label: "Serveurs & Salle", icon: "👨‍🍳" },
    ];

    return (
        <nav className="bg-slate-900 text-white shadow-lg border-b border-slate-800 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    
                    {/* Logo / Nom du Restaurant */}
                    <div className="flex items-center gap-2 font-bold text-xl tracking-wide text-amber-500">
                        <span className="text-2xl">🍴</span>
                        <span>LAS<span className="text-white"> VEGAS</span></span>
                    </div>

                    {/* Menu de navigation central */}
                    <ul className="flex items-center space-x-2 md:space-x-4">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <li key={item.path}>
                                    <Link
                                        to={item.path}
                                        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm md:text-base font-medium transition-all duration-200 ${
                                            isActive
                                                ? "bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20"
                                                : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                        }`}
                                    >
                                        <span>{item.icon}</span>
                                        <span>{item.label}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    {/* Bouton Déconnexion séparé à droite */}
                    <div>
                        <Link
                            to="/deconnection"
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm md:text-base font-medium text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-600 hover:text-white transition-all duration-200"
                        >
                            <span>🚪</span>
                            <span className="hidden sm:inline">Déconnexion</span>
                        </Link>
                    </div>

                </div>
            </div>
        </nav>
    );
};

export default NavigationMenu;