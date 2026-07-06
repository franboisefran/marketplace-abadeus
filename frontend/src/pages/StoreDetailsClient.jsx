import { MessageSquare, Star, Store, X } from 'lucide-react';
import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import ClientNavbar from '../components/ClientNavbar';
import { AuthContext } from '../contexts/AuthContext';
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
  'AUTO_PARTS': 'Automóveis e Peças',
  'GENERAL_SERVICES': 'Serviços Gerais',
  'TECH_ELECTRONICS': 'Tecnologia e Eletrônicos',
  'OTHER': 'Outros'
};

export default function StoreDetailsClient() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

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
  
  // Loja e produtos
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);

  // Avaliações
  const [reviewsData, setReviewsData] = useState({ reviews: [], totalReviews: 0, averageRating: 0 });
  
  // Modal de avaliação
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    api.get(`/stores/${id}`)
      .then(response => {
        setStore(response.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Erro ao buscar loja:', err);
        setLoading(false);
      });

    fetchReviews();
  }, [id]);

  const fetchReviews = () => {
    api.get(`/stores/${id}/reviews`)
      .then(response => {
        if (!response.data.error) {
          setReviewsData(response.data);
        }
      })
      .catch(err => console.error('Erro ao buscar avaliações:', err));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.warning('Por favor, selecione uma nota de 1 a 5 estrelas');
      return;
    }

    setSubmittingReview(true);

    try {
      await api.post(`/stores/${id}/reviews`, { rating, comment });
      toast.success('Avaliação enviada com sucesso!');
      setIsReviewModalOpen(false);
      setRating(0);
      setComment('');
      fetchReviews();
    } catch (error) {
      console.error('Erro:', error);
      toast.error(error.response?.data?.error || 'Erro ao enviar a avaliação. Tente novamente!');
    } finally {
      setSubmittingReview(false);
    }
  };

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

      {/* Cabeçalho da loja (banner+logo) */}
      <div className="bg-white border-b border-gray-200 pb-8">
        {/* Banner */}
        <div className="h-48 md:h-64 bg-gray-200 w-full relative">
          {store.bannerUrl ? (
            <img src={getImageUrl(store.bannerUrl)} alt="Banner" className="w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
          )}
        </div>

        {/* Info da loja */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-16 sm:-mt-20 flex flex-col items-center">
          {/* Logo */}
          <div className="w-32 h-32 sm:w-40 sm:h-40 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center overflow-hidden z-10">
             {store.logoUrl ? (
               <img src={getImageUrl(store.logoUrl)} alt="Logo" className="w-full h-full object-cover" />
             ) : (
               <Store size={48} className="text-gray-400" />
             )}
          </div>
          
          <h1 className="mt-4 text-3xl font-extrabold text-gray-900 text-center">
            {store.name}
          </h1>
          
          {/* Média de avaliações */}
          {reviewsData.totalReviews > 0 && (
            <div className="flex items-center mt-2 gap-1.5 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
              <Star className="text-yellow-500 fill-yellow-500" size={16} />
              <span className="font-bold text-yellow-700">{reviewsData.averageRating}</span>
              <span className="text-yellow-600 text-sm">({reviewsData.totalReviews} avaliações)</span>
            </div>
          )}

          {/* Categoria */}
          <p className="mt-2 text-sm font-medium text-blue-600 uppercase tracking-wide">
            {categoryMap[store.category] || store.category || 'Vendedor independente'}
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
                    <img src={getImageUrl(product.imageUrl)} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-gray-400">Sem imagem</span>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="text-md font-semibold text-gray-800 mb-2 line-clamp-2">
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

      {/* Seção de avaliações */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between border-b pb-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Avaliações da loja</h2>
          <button 
            onClick={() => setIsReviewModalOpen(true)}
            className="bg-blue-50 text-blue-600 font-semibold px-4 py-2 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors"
          >
            Avaliar esta loja
          </button>
        </div>

        {reviewsData.reviews.length === 0 ? (
          <div className="text-center text-gray-500 py-12 bg-white rounded-xl border border-gray-200 border-dashed">
            <MessageSquare size={40} className="mx-auto text-gray-300 mb-3" />
            <p>Esta loja ainda não possui avaliações. Seja o primeiro a avaliar!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviewsData.reviews.map(review => (
              <div key={review.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                      {review.user?.avatarUrl ? (
                        <img src={getImageUrl(review.user.avatarUrl)} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-gray-500 font-bold">{review.user?.name?.charAt(0)}</span>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">{review.user?.name}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(review.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className={i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"} />
                    ))}
                  </div>
                </div>
                {review.comment && (
                  <p className="text-gray-600 text-sm mt-2">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de avaliação */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setIsReviewModalOpen(false)} 
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-1.5 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
            
            <h3 className="text-xl font-bold text-gray-900 mb-1">Avaliar {store.name}</h3>
            <p className="text-sm text-gray-500 mb-6">Compartilhe sua experiência com outros clientes</p>

            <form onSubmit={handleSubmitReview}>
              {/* Estrelas */}
              <div className="flex justify-center gap-2 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="focus:outline-none transform hover:scale-110 transition-transform"
                  >
                    <Star 
                      size={36} 
                      className={`${(hoverRating || rating) >= star ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"} transition-colors`} 
                    />
                  </button>
                ))}
              </div>

              {/* Campo de comentário */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comentário (opcional)
                </label>
                <textarea 
                  rows="4" 
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="O que você achou dos produtos e do atendimento?"
                  className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none resize-none text-sm"
                ></textarea>
              </div>

              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsReviewModalOpen(false)}
                  className="flex-1 py-2.5 font-medium border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={submittingReview || rating === 0}
                  className="flex-1 py-2.5 font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submittingReview ? 'Enviando...' : 'Enviar avaliação'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}