import React from 'react';

const Loading = ({ props, text }) => {
    const message = props || text || "Chargement en cours...";

    return (
        <div className="flex flex-col justify-center items-center py-12 px-4 w-full">
            {/* Spinner double anneau avec icône */}
            <div className="relative flex items-center justify-center w-16 h-16 mb-4">
                {/* Cercle de fond statique */}
                <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
                {/* Anneau ambré en rotation */}
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-amber-500 border-r-amber-500 animate-spin"></div>
                {/* Icône centrale */}
                <span className="text-xl select-none">🍽️</span>
            </div>

            {/* Texte de chargement */}
            <p className="text-sm font-semibold text-slate-700 tracking-wide animate-pulse text-center">
                {message}
            </p>
        </div>
    );
};

export default Loading;