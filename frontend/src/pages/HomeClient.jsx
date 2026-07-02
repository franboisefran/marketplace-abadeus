import React, { useState, useEffect } from 'react';
import ClientNavbar from '../components/ClientNavbar';
import { Link } from 'react-router-dom';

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


export default function HomeClient() {
  const [products, setProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:3000/api/home')
      .then(res => res.json())
      .then(data => {
        setProducts(data.products || []);
        setStores(data.stores || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Erro ao buscar dados da home:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-500 font-medium">Carregando vitrine...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Navegação Fixa no Topo */}
      <ClientNavbar />
      
      {/* Hero Section */}
      <div className="bg-blue-600 text-white py-16 text-center">
        <h1 className="text-4xl font-bold mb-4">Bem-vindo ao Marketplace Abadeus</h1>
        <p className="text-lg">Encontre os melhores produtos das melhores lojas</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Seção de Lojas em Destaque */}
        {stores.length > 0 && (
          <section className="mb-16">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Lojas em destaque</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {stores.map(store => (
                <Link 
                  key={store.id} 
                  to={`/store/${store.id}`}
                  className="bg-white rounded-lg shadow overflow-hidden border border-gray-100 hover:shadow-md transition cursor-pointer block"
                >
                  {/* Banner da loja */}
                  <div className="h-24 bg-gray-200 w-full object-cover">
                    {store.bannerUrl && (
                      <img src={`http://localhost:3000${store.bannerUrl}`} alt={`Banner da ${store.name}`} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="p-4 text-center -mt-10 relative">
                    {/* Logo da loja */}
                    <div className="w-16 h-16 bg-white rounded-full mx-auto border-4 border-white shadow flex items-center justify-center overflow-hidden">
                       {store.logoUrl ? (
                          <img src={`http://localhost:3000${store.logoUrl}`} alt={`Logo da ${store.name}`} className="h-full w-full object-cover" />
                       ) : (
                         <span className="text-gray-400 font-bold text-xl">{store.name.charAt(0).toUpperCase()}</span>
                       )}
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-gray-800">{store.name}</h3>
                    <p className="text-sm text-gray-500">
                      {categoryMap[store.category] || store.category || 'Categoria não definida'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Seção de Produtos (Novidades) */}
        <section>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Novidades</h2>
          
          {products.length === 0 ? (
            <div className="text-center text-gray-500 py-10 bg-white rounded-lg border border-gray-200">
              Nenhum produto disponível no momento
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map(product => (
                <Link 
                  key={product.id} 
                  to={`/product/${product.id}`}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden flex flex-col hover:shadow-lg transition cursor-pointer"
                >
                  
                  {/* Foto do Produto */}
                  <div className="aspect-w-1 aspect-h-1 w-full bg-gray-100 flex items-center justify-center h-48">
                    {product.imageUrl ? (
                      <img src={`http://localhost:3000${product.imageUrl}`} alt={product.name} className="object-cover w-full h-full" />
                    ) : (
                      <span className="text-gray-400">Sem imagem</span>
                    )}
                  </div>

                  {/* Info do Produto */}
                  <div className="p-4 flex flex-col flex-grow">
                    {/* Nome da loja que está vendendo */}
                    <span className="text-xs text-blue-600 font-medium mb-1">
                      {product.merchant?.store?.name || 'Vendedor independente'}
                    </span>
                    
                    <h3 className="text-md font-semibold text-gray-800 mb-2 line-clamp-2 title-font">
                      {product.name}
                    </h3>
                    
                    <div className="mt-auto flex items-center justify-between">
                      <span className="text-lg font-bold text-gray-900">
                        R$ {product.price.toFixed(2).replace('.', ',')}
                      </span>
                      <button className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm transition">
                        Comprar
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}