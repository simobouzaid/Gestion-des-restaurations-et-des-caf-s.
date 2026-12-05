import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

axios.defaults.withCredentials = true;
axios.defaults.baseURL = 'http://127.0.0.1:8000';

const CreateProduct = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [name, setName] = useState('');
  const [prix, setPrix] = useState('');
  const [type, setType] = useState('tacos');
  // const [imageFile, setImageFile] = useState(null);
  // const [imagePreview, setImagePreview] = useState(null);

  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Créer un Produit | RESTO PRO';

    if (!token) {
      navigate('/login', { replace: true });
    }
  }, [token, navigate]);

  // useEffect(() => {
  //   return () => {
  //     if (imagePreview) {
  //       URL.revokeObjectURL(imagePreview);
  //     }
  //   };
  // }, [imagePreview]);

  const handlePrixChange = (e) => {
    const val = e.target.value;
    setPrix(val);

    if (val !== '' && Number(val) < 0) {
      setErrorMessage('Le prix ne peut pas être inférieur à 0 DH.');
    } else if (errorMessage === 'Le prix ne peut pas être inférieur à 0 DH.') {
      setErrorMessage('');
    }
  };

  // const handleFileChange = (e) => {
  //   const file = e.target.files?.[0] || null;
  //   setImageFile(file);

  //   if (imagePreview) {
  //     URL.revokeObjectURL(imagePreview);
  //   }

  //   if (file) {
  //     setImagePreview(URL.createObjectURL(file));
  //   } else {
  //     setImagePreview(null);
  //   }
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    if (!name.trim()) {
      setErrorMessage('Le nom du produit est obligatoire.');
      return;
    }

    if (prix === '' || Number(prix) < 0) {
      setErrorMessage('Veuillez saisir un prix valide (0 DH ou plus).');
      return;
    }

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('prix', prix);
    formData.append('type', type);

    // if (imageFile) {
    //   formData.append('image', imageFile);
    // }

    try {
      setSubmitting(true);
      setErrorMessage('');

      await axios.get('/sanctum/csrf-cookie');

      await axios.post('/api/product', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });

      navigate('/product');
    } catch (err) {
      const status = err.response?.status;

      if (status === 401) {
        localStorage.removeItem('token');
        navigate('/login', { replace: true });
        return;
      }

      if (err.response) {
        const laravelErrors = err.response.data?.errors;
        const firstValidationError = laravelErrors
          ? Object.values(laravelErrors).flat()[0]
          : null;

        setErrorMessage(
          firstValidationError ||
            err.response.data?.message ||
            'Veuillez vérifier tous les champs obligatoires.'
        );
      } else {
        setErrorMessage('Impossible de se connecter au serveur. Vérifiez votre connexion.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">

        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
              <span>🍽️</span> Nouveau Produit
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Ajoutez un plat, une boisson ou une formule à votre carte
            </p>
          </div>

          <Link
            to="/product"
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-700 font-semibold px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm transition-colors text-sm w-full sm:w-auto"
          >
            <span>←</span>
            <span>Retour à la carte</span>
          </Link>
        </div>

        {/* Carte du formulaire */}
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

            {/* Nom du produit */}
            <div>
              <label
                htmlFor="productName"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Nom du produit <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  🥗
                </span>
                <input
                  id="productName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex : Tacos Poulet Grillé, Pizza 4 Fromages..."
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                />
              </div>
            </div>

            {/* Prix & Catégorie */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Prix */}
              <div>
                <label
                  htmlFor="productPrix"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Prix (DH) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 font-bold text-xs pointer-events-none">
                    DH
                  </span>
                  <input
                    id="productPrix"
                    type="number"
                    step="0.01"
                    min="0"
                    value={prix}
                    onChange={handlePrixChange}
                    placeholder="0.00"
                    required
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                  />
                </div>
              </div>

              {/* Catégorie */}
              <div>
                <label
                  htmlFor="productType"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Catégorie
                </label>
                <select
                  id="productType"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                >
                  {/* <option value="tacos">🌮 Tacos</option>
                  <option value="pizza">🍕 Pizza</option> */}
                  <option value="the">🍵 Thé</option>
                  <option value="caffe">☕ Café</option>
                  <option value="boisson">🥤 Boisson</option>
                  <option value="autre">🍽️ Autre</option>
                </select>
              </div>
            </div>

            {/* Upload Image + Aperçu */}
            {/* <div>
              <label
                htmlFor="productImage"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Photo du produit
              </label>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <label
                  htmlFor="productImage"
                  className="w-full flex-1 cursor-pointer border-2 border-dashed border-slate-300 hover:border-amber-500 bg-slate-50 hover:bg-amber-50/40 rounded-xl p-4 text-center transition-colors"
                >
                  <span className="block text-2xl mb-1">📷</span>
                  <span className="block text-xs font-semibold text-slate-700">
                    {imageFile ? imageFile.name : 'Cliquez pour choisir une image'}
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-0.5">
                    PNG, JPG, WEBP ou GIF (max. 2 Mo)
                  </span>
                  <input
                    id="productImage"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {imagePreview && (
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-200 shadow-sm shrink-0">
                    <img
                      src={imagePreview}
                      alt="Aperçu du produit"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div> */}

            {/* Boutons */}
            <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
              <Link
                to="/product"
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
                <span>➕</span>
                <span>{submitting ? 'Création en cours...' : 'Créer le produit'}</span>
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
};

export default CreateProduct;