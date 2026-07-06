import React, { useState, useEffect } from 'react';
import { ShoppingBag, Sparkles } from 'lucide-react';
import ClientNavbar from '../components/ClientNavbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';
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

export default function HomeClient() {
  const [products, setProducts] = useState([]);
  const [promotionalProducts, setPromotionalProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/home')
      .then(response => {
        setProducts(response.data.products || []);
        setPromotionalProducts(response.data.promotionalProducts || []);
        setStores(response.data.stores || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Erro ao buscar dados da home:', err);
        setLoading(false);
      });
  }, []);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-500 font-medium">Carregando vitrine...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      
      <ClientNavbar />
      
      {/* Hero Section */}
      <div className="relative bg-blue-600 overflow-hidden">
        
        {/* Efeitos de blur */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-white rounded-full mix-blend-overlay opacity-10 blur-3xl"></div>
          <div className="absolute top-1/2 -right-12 w-72 h-72 bg-white rounded-full mix-blend-overlay opacity-10 blur-3xl"></div>
        </div>

        {/* Conteúdo principal */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 flex flex-col md:flex-row items-center justify-between gap-12">
          
          {/* Lado esquerdo */}
          <div className="text-center md:text-left text-white flex-1 lg:max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight leading-tight">
              Bem-vindo ao <br />
              Marketplace <span className="text-orange-400 drop-shadow-md">Abadeus</span>
            </h1>
            <p className="text-lg md:text-xl font-light text-blue-100 mt-4">
              Encontre produtos de diversas lojas locais e independentes e<br /> apoie o comércio da sua região
            </p>
          </div>

          {/* Lado direito */}
          <div className="relative flex-shrink-0 flex flex-col md:flex-row gap-8 mt-8 md:mt-0 items-center">
            
            {/* Ticket 1: Ofertas do dia */}
            <a href="#ofertas" onClick={(e) => scrollToSection(e, 'ofertas')} className="bg-white rounded-xl shadow-2xl p-6 flex items-center gap-5 transform -rotate-2 md:-translate-y-6 hover:rotate-0 hover:translate-y-0 transition-all duration-300 select-none cursor-pointer">
              <div className="bg-[#26a69a] p-4 rounded-full text-white">
                <ShoppingBag size={36} strokeWidth={2.5} />
              </div>
              <div className="pr-4">
                <p className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-1">Ofertas</p>
                <p className="text-3xl font-black text-orange-500 uppercase tracking-tighter leading-none">Do Dia</p>
              </div>
              <div className="absolute top-1/2 -left-4 w-8 h-8 bg-blue-600 rounded-full transform -translate-y-1/2"></div>
              <div className="absolute top-1/2 -right-4 w-8 h-8 bg-blue-600 rounded-full transform -translate-y-1/2"></div>
            </a>

            {/* Ticket 2: Ver novidades */}
            <a href="#novidades" onClick={(e) => scrollToSection(e, 'novidades')} className="bg-white rounded-xl shadow-2xl p-6 flex items-center gap-5 rotate-2 md:translate-y-10 hover:rotate-0 hover:translate-y-0 transition-all duration-300 select-none cursor-pointer">
              <div className="bg-indigo-500 p-4 rounded-full text-white">
                <Sparkles size={36} strokeWidth={2.5} />
              </div>
              <div className="pr-4">
                <p className="text-3xl font-black text-gray-900 uppercase tracking-tighter leading-none mb-1">Ver</p>
                <p className="text-3xl font-black text-blue-600 uppercase tracking-tighter leading-none">Novidades</p>
              </div>
              <div className="absolute top-1/2 -left-4 w-8 h-8 bg-blue-600 rounded-full transform -translate-y-1/2"></div>
              <div className="absolute top-1/2 -right-4 w-8 h-8 bg-blue-600 rounded-full transform -translate-y-1/2"></div>
            </a>
            
          </div>
        </div>
      </div>
      
      {/* WRAPPER PRINCIPAL */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Seção de lojas em destaque */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Lojas em destaque</h2>
          
          {stores.length === 0 ? (
            <div className="text-center text-gray-500 py-10 bg-white rounded-lg border border-gray-200">
              Nenhuma loja disponível no momento
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {stores.map(store => (
                <Link 
                  key={store.id} 
                  to={`/store/${store.id}`}
                  className="bg-white rounded-lg shadow overflow-hidden border border-gray-100 hover:shadow-md transition cursor-pointer block"
                >
                  <div className="h-24 bg-gray-200 w-full object-cover">
                    {store.bannerUrl && (
                      <img src={getImageUrl(store.bannerUrl)} alt={`Banner da ${store.name}`} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="p-4 text-center -mt-10 relative">
                    <div className="w-16 h-16 bg-white rounded-full mx-auto border-4 border-white shadow flex items-center justify-center overflow-hidden">
                       {store.logoUrl ? (
                         <img src={getImageUrl(store.logoUrl)} alt={`Logo da ${store.name}`} className="h-full w-full object-cover" />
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
          )}
        </section>

        {/* Seção de produtos (Novidades) */}
        <section id="novidades" className="scroll-mt-24 mb-16">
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
                  <div className="aspect-w-1 aspect-h-1 w-full bg-gray-100 flex items-center justify-center h-48">
                    {product.imageUrl ? (
                      <img src={getImageUrl(product.imageUrl)} alt={product.name} className="object-cover w-full h-full" />
                    ) : (
                      <span className="text-gray-400">Sem imagem</span>
                    )}
                  </div>
                  <div className="p-4 flex flex-col flex-grow">
                    <span className="text-xs text-blue-600 font-medium mb-1">
                      {product.merchant?.store?.name || 'Vendedor independente'}
                    </span>
                    <h3 className="text-md font-semibold text-gray-800 mb-2 line-clamp-2 title-font">
                      {product.name}
                    </h3>
                    <div className="mt-auto flex items-center justify-between">
                      
                      {/* Área do preço */}
                      <div>
                        {product.discountPrice ? (
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <span className="bg-red-100 text-red-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                                {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
                              </span>
                              <span className="text-xs text-gray-400 line-through font-medium">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(product.price))}
                              </span>
                            </div>
                            <span className="text-lg font-extrabold text-green-600">
                              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(product.discountPrice))}
                            </span>
                          </div>
                        ) : (
                          <span className="text-lg font-bold text-gray-900">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(product.price))}
                          </span>
                        )}
                      </div>

                      {/* Botão de comprar */}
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

        {/* Seção de ofertas do dia */}
        <section id="ofertas" className="scroll-mt-24">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Ofertas do dia</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            
            {promotionalProducts.length === 0 ? (
              <div className="col-span-full text-center text-gray-500 py-10 bg-white rounded-lg border border-gray-200 border-dashed">
                Nenhuma oferta disponível no momento
              </div>
            ) : (
              promotionalProducts.map((product) => (
                <Link 
                  key={product.id} 
                  to={`/product/${product.id}`}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden flex flex-col hover:shadow-lg transition cursor-pointer"
                >
                  
                  {/* Imagem do produto */}
                  <div className="aspect-w-1 aspect-h-1 w-full bg-gray-100 flex items-center justify-center h-48">
                    {product.imageUrl ? (
                      <img src={getImageUrl(product.imageUrl)} alt={product.name} className="object-cover w-full h-full hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <span className="text-gray-400">Sem imagem</span>
                    )}
                  </div>

                  {/* Detalhes do produto */}
                  <div className="p-4 flex flex-col flex-grow">
                    <span className="text-xs text-blue-600 font-medium mb-1">
                      {product.merchant?.store?.name || 'Vendedor independente'}
                    </span>
                    <h3 className="text-md font-semibold text-gray-800 mb-2 line-clamp-2">
                      {product.name}
                    </h3>
                    
                    <div className="mt-auto flex items-center justify-between">
                      {/* Área do preço com desconto */}
                      <div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="bg-red-100 text-red-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                              {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
                            </span>
                            <span className="text-xs text-gray-400 line-through font-medium">
                              R$ {Number(product.price).toFixed(2).replace('.', ',')}
                            </span>
                          </div>
                          <span className="text-lg font-extrabold text-green-600">
                            R$ {Number(product.discountPrice).toFixed(2).replace('.', ',')}
                          </span>
                        </div>
                      </div>

                      {/* Botão de comprar */}
                      <button className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm transition">
                        Comprar
                      </button>
                    </div>
                  </div>
                </Link>
              ))
            )}

          </div>
        </section>

      </div>
      <Footer />
    </div>
  );
}