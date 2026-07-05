import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ClientNavbar from '../components/ClientNavbar';
import api from '../services/api';
import { getImageUrl } from '../utils/formatters';

const categoryMap = {
  'FOOD_BEVERAGE': 'Alimentos e Bebidas',
  'CRAFTS_CERAMICS': 'Artes e Artesanato',
  'BEAUTY_PERSONAL_CARE': 'Beleza e Cuidados Pessoais',
  'HOME_DECOR': 'Casa e Decoração',
  'DESIGN_DIGITAL_ARTS': 'Design e Artes Digitais',
  'BOOKS_STATIONERY': 'Livros e Papelaria',
  'FASHION_APPAREL': 'Moda e Vestuário',
  'HEALTH_WELLNESS': 'Saúde e Bem-estar',
  'GENERAL_SERVICES': 'Serviços Gerais',
  'TECH_ELECTRONICS': 'Tecnologia e Eletrônicos',
  'OTHER': 'Outros'
};

export default function StoresClient() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stores')
      .then(response => {
        setStores(response.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Erro ao buscar lojas:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-500 font-medium">Carregando lojas...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ClientNavbar />
      
      {/* Cabeçalho da página */}
      <div className="bg-white border-b border-gray-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Nossas lojas
          </h1>
          <p className="mt-4 text-lg text-gray-500">
            Descubra marcas incríveis e vendedores independentes no nosso Marketplace
          </p>
        </div>
      </div>

      {/* Grid de lojas */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {stores.length === 0 ? (
          <div className="text-center text-gray-500 py-10 bg-white rounded-lg border border-gray-200">
            Nenhuma loja encontrada no momento
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {stores.map(store => (
              <Link 
                key={store.id} 
                to={`/store/${store.id}`} 
                className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-100 flex flex-col group"
                >
                {/* Banner */}
                <div className="h-32 bg-gray-200 w-full relative overflow-hidden">
                  {store.bannerUrl ? (
                    <img 
                      src={getImageUrl(store.bannerUrl)} 
                      alt={`Banner da ${store.name}`} 
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-blue-600 opacity-80"></div>
                  )}
                </div>
                
                {/* Container de informações */}
                <div className="px-5 pb-6 text-center flex-grow flex flex-col items-center relative -mt-12">
                  {/* Logo */}
                  <div className="w-24 h-24 bg-white rounded-full border-4 border-white shadow-md flex items-center justify-center overflow-hidden z-10">
                     {store.logoUrl ? (
                       <img src={getImageUrl(store.logoUrl)} alt={`Logo da ${store.name}`} className="h-full w-full object-cover" />
                     ) : (
                       <span className="text-gray-400 font-bold text-3xl">{store.name.charAt(0).toUpperCase()}</span>
                     )}
                  </div>
                  
                  <h3 className="mt-4 text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {store.name}
                  </h3>
                  
                  {/* Categoria */}
                  <p className="mt-1 text-sm text-gray-500 font-medium">
                    {categoryMap[store.category] || store.category || 'Categoria não definida'}
                  </p>
                  
                  {/* Descrição */}
                  {store.description && (
                    <div 
                      className="mt-3 text-sm text-gray-600 line-clamp-2"
                      dangerouslySetInnerHTML={{ __html: store.description }}
                    />
                  )}
                  
                  <div className="mt-auto pt-4 w-full">
                    <span className="inline-block bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full font-semibold">
                      Ver produtos
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}