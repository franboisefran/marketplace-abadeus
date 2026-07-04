import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import ClientNavbar from '../components/ClientNavbar';
import { ShoppingCart, Store } from 'lucide-react';
import { CartContext } from '../contexts/CartContext';
import api from '../services/api';
import { toast } from 'sonner';
import { getImageUrl } from '../utils/formatters';

export default function ProductDetailsClient() {
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(response => {
        setProduct(response.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Erro ao buscar produto:', err);
        setLoading(false);
      });
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`Adicionado ${quantity}x "${product.name}" ao carrinho!`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-500 font-medium">Carregando detalhes...</div>
      </div>
    );
  }

  if (!product || product.error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <ClientNavbar />
        <div className="flex flex-col items-center justify-center py-20">
          <h2 className="text-2xl font-bold text-gray-800">Produto não encontrado :(</h2>
          <Link to="/" className="mt-4 text-blue-600 hover:underline">Voltar para a vitrine</Link>
        </div>
      </div>
    );
  }

  const store = product.merchant?.store;

  return (
    <div className="min-h-screen bg-gray-50">
      <ClientNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumb */}
        <div className="text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <span className="mx-2">/</span>
          {store && (
            <>
              <Link to={`/store/${store.id}`} className="hover:text-blue-600">{store.name}</Link>
              <span className="mx-2">/</span>
            </>
          )}
          <span className="text-gray-800">{product.name}</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col md:flex-row">
          
          {/* Coluna da imagem (esquerda) */}
          <div className="w-full md:w-1/2 bg-gray-100 flex items-center justify-center p-8 min-h-[400px]">
            {product.imageUrl ? (
              <img 
                src={getImageUrl(product.imageUrl)} 
                alt={product.name} 
                className="max-w-full max-h-[500px] object-contain rounded-lg shadow-sm"
              />
            ) : (
              <div className="text-gray-400 text-lg flex flex-col items-center">
                <Store size={48} className="mb-4 opacity-50" />
                <span>Imagem indisponível</span>
              </div>
            )}
          </div>

          {/* Coluna de informações (direita) */}
          <div className="w-full md:w-1/2 p-8 lg:p-12 flex flex-col">
            
            {/* Info da loja */}
            {store && (
              <Link to={`/store/${store.id}`} className="text-sm text-blue-600 font-semibold mb-2 hover:underline flex items-center gap-2">
                {store.logoUrl ? (
                   <img src={getImageUrl(store.logoUrl)} alt="Logo" className="w-6 h-6 rounded-full border border-gray-200 object-cover" />
                ) : (
                   <Store size={16} />
                )}
                Vendido por {store.name}
              </Link>
            )}

            <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
            
            <div className="mb-6">
              {product.discountPrice ? (
                <div className="flex flex-col">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="bg-red-100 text-red-700 text-sm font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider">
                      {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
                    </span>
                    <span className="text-lg text-gray-400 line-through font-medium">
                      R$ {Number(product.price).toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  <span className="text-3xl font-extrabold text-green-600">
                    R$ {Number(product.discountPrice).toFixed(2).replace('.', ',')}
                  </span>
                </div>
              ) : (
                <div className="text-3xl font-extrabold text-gray-900">
                  R$ {Number(product.price).toFixed(2).replace('.', ',')}
                </div>
              )}
            </div>

            {/* Descrição do produto */}
            <div className="prose prose-sm text-gray-600 mb-8 flex-grow">
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-2">Descrição do produto</h3>
              
              {product.description ? (
                <div 
                  className="leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              ) : (
                <p className="leading-relaxed">
                  Nenhuma descrição fornecida pelo vendedor
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 pt-6 mt-auto">
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-medium text-gray-700">Quantidade:</span>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-l-lg transition"
                  >
                    -
                  </button>
                  <span className="px-4 py-1 border-x border-gray-300 font-medium">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-r-lg transition"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-gray-500">
                  {product.stock} disponíveis
                </span>
              </div>

              <button 
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <ShoppingCart size={20} />
                {product.stock > 0 ? 'Adicionar ao carrinho' : 'Esgotado'}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}