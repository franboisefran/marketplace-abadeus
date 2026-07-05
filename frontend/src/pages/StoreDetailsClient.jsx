import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ClientNavbar from '../components/ClientNavbar';
import { Store, MessageSquare } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import api from '../services/api';
import { toast } from 'sonner';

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

export default function StoreDetailsClient() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleContactStore = async () => {
    if (!user) {
      toast.error('Você precisa estar logado para enviar uma mensagem!');
      navigate('/login');
      return;
    }

    try {
      const res = await api.post('/chat/conversations', {
        merchantId: store.merchantId,
        storeId: store.id
      });
      
      navigate(`/chat?id=${res.data.id}`);
    } catch (err) {
      console.error('Erro ao iniciar conversa:', err);
      toast.error(err.response?.data?.error || 'Erro ao iniciar conversa com a loja.');
    }
  };

  useEffect(() => {
    fetch(`http://localhost:3000/api/stores/${id}`)
      .then(res => res.json())
      .then(data => {
        setStore(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Erro ao buscar loja:', err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-500 font-medium">Carregando loja...</div>
      </div>
    );
  }

  if (!store || store.error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <ClientNavbar />
        <div className="flex flex-col items-center justify-center py-20">
          <h2 className="text-2xl font-bold text-gray-800">Loja não encontrada :(</h2>
          <Link to="/stores" className="mt-4 text-blue-600 hover:underline">Ver todas as lojas</Link>
        </div>
      </div>
    );
  }

  const products = store.merchant?.products || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <ClientNavbar />

      {/* Cabeçalho da loja (Banner + Logo) */}
      <div className="bg-white border-b border-gray-200 pb-8">
        {/* Banner */}
        <div className="h-48 md:h-64 bg-gray-200 w-full relative">
          {store.bannerUrl ? (
            <img src={`http://localhost:3000${store.bannerUrl}`} alt="Banner" className="w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
          )}
        </div>

        {/* Info da loja */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-16 sm:-mt-20 flex flex-col items-center">
          {/* Logo */}
          <div className="w-32 h-32 sm:w-40 sm:h-40 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center overflow-hidden z-10">
             {store.logoUrl ? (
               <img src={`http://localhost:3000${store.logoUrl}`} alt="Logo" className="w-full h-full object-cover" />
             ) : (
               <Store size={48} className="text-gray-400" />
             )}
          </div>
          
          <h1 className="mt-4 text-3xl font-extrabold text-gray-900 text-center">
            {store.name}
          </h1>
          
          {/* Categoria */}
          <p className="mt-1 text-sm font-medium text-blue-600 uppercase tracking-wide">
            {categoryMap[store.category] || store.category || 'Vendedor Independente'}
          </p>
          
          {/* Descrição */}
          {store.description && (
            <div 
              className="mt-4 max-w-2xl text-center text-gray-600"
              dangerouslySetInnerHTML={{ __html: store.description }}
            />
          )}

          {/* Botão de contato */}
          <button
            onClick={handleContactStore}
            className="mt-5 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200"
          >
            <MessageSquare size={18} />
            Conversar com a loja
          </button>
        </div>
      </div>

      {/* Vitrine de produtos da loja */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">
          Produtos de {store.name}
        </h2>

        {products.length === 0 ? (
          <div className="text-center text-gray-500 py-16 bg-white rounded-xl border border-gray-200 shadow-sm">
            <Store size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-lg">Esta loja ainda não possui produtos cadastrados</p>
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
                  {/* Imagem do produto */}
                  {product.imageUrl ? (
                    <img src={`http://localhost:3000${product.imageUrl}`} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-gray-400">Sem imagem</span>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="text-md font-semibold text-gray-800 mb-2 line-clamp-2">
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
      </div>
    </div>
  );
}