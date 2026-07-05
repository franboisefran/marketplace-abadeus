import { MessageSquare, ShoppingCart, Store, Tags, X } from 'lucide-react';
import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import ClientNavbar from '../components/ClientNavbar';
import { AuthContext } from '../contexts/AuthContext';
import { CartContext } from '../contexts/CartContext';
import api from '../services/api';
import { getImageUrl, formatPrice } from '../utils/formatters';

export default function ProductDetailsClient() {
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [offerValue, setOfferValue] = useState('');
  const [sendingOffer, setSendingOffer] = useState(false);

  const handleSendOffer = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Você precisa estar logado para enviar uma oferta!');
      navigate('/login');
      return;
    }

    const cleanValue = offerValue.replace(/\./g, '').replace(',', '.');
    if (!offerValue || isNaN(parseFloat(cleanValue))) {
      toast.error('Por favor, insira um valor válido para a oferta!');
      return;
    }

    const value = parseFloat(cleanValue);
    if (value <= 0) {
      toast.error('O valor da oferta deve ser maior que zero!');
      return;
    }

    setSendingOffer(true);
    try {
      const store = product.merchant?.store;
      // 1. Garantir que a conversa existe
      const convRes = await api.post('/chat/conversations', {
        merchantId: product.merchantId,
        productId: product.id,
        storeId: store?.id
      });
      
      const conversationId = convRes.data.id;
      const formattedValue = value.toFixed(2).replace('.', ',');

      // 2. Enviar a mensagem especial de tipo OFFER
      await api.post(`/chat/conversations/${conversationId}/messages`, {
        text: `Gostaria de oferecer R$ ${formattedValue} por este produto.`,
        type: 'OFFER',
        offerAmount: value
      });

      toast.success('Oferta enviada com sucesso!');
      setIsOfferModalOpen(false);
      setOfferValue('');
      navigate(`/chat?id=${conversationId}`);
    } catch (err) {
      console.error('Erro ao enviar oferta:', err);
      toast.error(err.response?.data?.error || 'Erro ao enviar oferta ao vendedor.');
    } finally {
      setSendingOffer(false);
    }
  };

  const handleContactSeller = async () => {
    if (!user) {
      toast.error('Você precisa estar logado para enviar uma mensagem!');
      navigate('/login');
      return;
    }

    try {
      const store = product.merchant?.store;
      const res = await api.post('/chat/conversations', {
        merchantId: product.merchantId,
        productId: product.id,
        storeId: store?.id
      });
      
      navigate(`/chat?id=${res.data.id}`);
    } catch (err) {
      console.error('Erro ao iniciar conversa:', err);
      toast.error(err.response?.data?.error || 'Erro ao iniciar conversa com o vendedor.');
    }
  };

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
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed mb-3"
              >
                <ShoppingCart size={20} />
                {product.stock > 0 ? 'Adicionar ao carrinho' : 'Esgotado'}
              </button>

              {product.allowsOffers && (
                <button 
                  onClick={() => setIsOfferModalOpen(true)}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-8 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mb-3"
                >
                  <Tags size={18} />
                  Dar uma oferta
                </button>
              )}

              <button 
                onClick={handleContactSeller}
                className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 font-bold py-3.5 px-8 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare size={18} className="text-gray-500" />
                Conversar com o vendedor
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* MODAL DE OFERTA */}
      {isOfferModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Tags className="text-orange-500" size={20} />
                Enviar Oferta de Preço
              </h3>
              <button 
                onClick={() => setIsOfferModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 p-1.5 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <p className="text-xs text-gray-500 mb-4">
              Valor original do produto: <span className="font-bold text-gray-800">R$ {product.price.toFixed(2).replace('.', ',')}</span>. 
              Sua oferta será enviada como uma mensagem no chat para negociação com o vendedor.
            </p>

            <form onSubmit={handleSendOffer} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Qual o valor da sua proposta?</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-sm">R$</span>
                  <input
                    type="text"
                    value={offerValue}
                    onChange={(e) => setOfferValue(formatPrice(e.target.value))}
                    placeholder="0,00"
                    required
                    className="w-full border border-gray-300 rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-base font-bold bg-gray-50 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsOfferModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={sendingOffer}
                  className="px-5 py-2.5 text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-colors shadow-md disabled:opacity-75"
                >
                  {sendingOffer ? 'Enviando...' : 'Enviar Proposta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}