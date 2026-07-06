import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ClientNavbar from '../components/ClientNavbar';
import { CartContext } from '../contexts/CartContext';
import { 
  CreditCard as CardIcon, 
  QrCode, 
  Barcode, 
  CheckCircle, 
  Copy, 
  Download, 
  ShieldCheck, 
  Loader2, 
  Calendar, 
  User, 
  Lock,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';
import { toast } from 'sonner';
import { getImageUrl } from '../utils/formatters';

export default function PaymentClient() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { clearCart } = useContext(CartContext);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('pix'); // 'pix' | 'boleto' | 'card'
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(null); // null | true | false

  // Credit Card Form State
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  // Fetch Order details
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await api.get(`/orders/${orderId}`);
        setOrder(response.data);
        if (response.data.status === 'PAID') {
          setPaymentSuccess(true);
        }
      } catch (error) {
        console.error('Erro ao carregar pedido:', error);
        toast.error('Não foi possível carregar as informações do pedido. Tente novamente mais tarde!');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  // Pix Copia e Cola Code
  const pixCode = `00020101021226830014br.gov.bcb.pix2561api.abadeus.com/pix/qr/v2/cob/order_${orderId}_total_${order?.total || 0}`;

  // Boleto Barcode Line
  const boletoLine = `34191.79001 01043.513184 91020.150008 7 934500000${Math.floor(order?.total || 0)}`;

  const handleCopy = (text, message) => {
    navigator.clipboard.writeText(text);
    toast.success(message);
  };

  const handleCardInputChange = (e) => {
    let { name, value } = e.target;

    if (name === 'number') {
      value = value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').trim().slice(0, 19);
    } else if (name === 'expiry') {
      value = value.replace(/\D/g, '');
      if (value.length > 2) {
        value = `${value.slice(0, 2)}/${value.slice(2, 4)}`;
      }
      value = value.slice(0, 5);
    } else if (name === 'cvv') {
      value = value.replace(/\D/g, '').slice(0, 4);
    } else if (name === 'name') {
      value = value.toUpperCase();
    }

    setCardData(prev => ({ ...prev, [name]: value }));
  };

  const executePayment = async (status) => {
    setIsProcessing(true);
    
    // Map internal key to backend method
    const backendMethod = {
      pix: 'PIX',
      boleto: 'BOLETO',
      card: 'CREDIT_CARD'
    }[paymentMethod];

    try {
      const response = await api.post(`/orders/${orderId}/payment`, {
        paymentMethod: backendMethod,
        paymentStatus: status ? 'SUCCESS' : 'FAILED'
      });

      if (status) {
        setPaymentSuccess(true);
        clearCart(); // Clear the cart when payment succeeds
        toast.success('Pagamento confirmado com sucesso!');
      } else {
        setPaymentSuccess(false);
        toast.error('O pagamento falhou na simulação. Tente novamente!');
      }
    } catch (error) {
      console.error('Erro ao atualizar pagamento:', error);
      toast.error(error.response?.data?.error || 'Erro ao processar pagamento. Tente novamente!');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-blue-600 h-10 w-10 mb-4" />
        <p className="text-gray-600 font-medium">Buscando detalhes do pedido...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <AlertCircle className="text-red-500 h-12 w-12 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Pedido não encontrado!</h2>
        <Link to="/" className="text-blue-600 hover:underline">Voltar para a vitrine</Link>
      </div>
    );
  }

  // Render Success State
  if (paymentSuccess === true) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col text-left">
        <ClientNavbar />
        <div className="max-w-md mx-auto my-auto p-8 bg-white rounded-3xl shadow-xl border border-green-100 flex flex-col items-center text-center">
          <div className="h-20 w-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="text-green-500 h-12 w-12" />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Pagamento confirmado!</h2>
          <p className="text-gray-500 mb-6">
            Obrigado! Seu pagamento para o pedido <strong className="text-gray-800">#{orderId}</strong> foi processado com sucesso!
          </p>

          <div className="w-full bg-gray-50 rounded-2xl p-5 mb-6 text-left border border-gray-100">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-500">Número do pedido:</span>
              <span className="text-sm font-semibold text-gray-800">#{orderId}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-500">Método de pagamento:</span>
              <span className="text-sm font-semibold text-gray-800">
                {order.paymentMethod || (paymentMethod === 'pix' ? 'Pix' : paymentMethod === 'boleto' ? 'Boleto bancário' : 'Cartão de crédito')}
              </span>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
              <span className="text-sm font-bold text-gray-800">Total Pago:</span>
              <span className="text-base font-extrabold text-green-600">
                R$ {order.total.toFixed(2).replace('.', ',')}
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate('/orders')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-colors flex justify-center items-center gap-2"
          >
            Acompanhar meus pedidos <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-left">
      <ClientNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">Pagamento do pedido</h1>
          <p className="text-gray-500 mt-1">Pedido #{orderId} • Selecione a forma de pagamento abaixo para concluir</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Area */}
          <div className="w-full lg:w-2/3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              
              {/* Payment Methods Selector tabs */}
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => { setPaymentMethod('pix'); setPaymentSuccess(null); }}
                  className={`flex-1 py-5 px-4 flex items-center justify-center gap-3 font-semibold text-sm transition-colors border-b-2 ${
                    paymentMethod === 'pix' 
                      ? 'border-blue-600 text-blue-600 bg-blue-50/30' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'
                  }`}
                >
                  <QrCode size={20} />
                  Pix (instantâneo)
                </button>
                <button
                  onClick={() => { setPaymentMethod('boleto'); setPaymentSuccess(null); }}
                  className={`flex-1 py-5 px-4 flex items-center justify-center gap-3 font-semibold text-sm transition-colors border-b-2 ${
                    paymentMethod === 'boleto' 
                      ? 'border-blue-600 text-blue-600 bg-blue-50/30' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'
                  }`}
                >
                  <Barcode size={20} />
                  Boleto bancário
                </button>
                <button
                  onClick={() => { setPaymentMethod('card'); setPaymentSuccess(null); }}
                  className={`flex-1 py-5 px-4 flex items-center justify-center gap-3 font-semibold text-sm transition-colors border-b-2 ${
                    paymentMethod === 'card' 
                      ? 'border-blue-600 text-blue-600 bg-blue-50/30' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'
                  }`}
                >
                  <CardIcon size={20} />
                  Cartão de crédito
                </button>
              </div>

              {/* Tab Contents */}
              <div className="p-8">
                
                {/* PIX TAB */}
                {paymentMethod === 'pix' && (
                  <div className="flex flex-col items-center">
                    <p className="text-gray-600 text-center mb-6 max-w-md">
                      Escaneie o QR Code abaixo com o aplicativo do seu banco ou use a opção Copia e Cola para pagar instantaneamente
                    </p>

                    {/* Mock QR Code Drawing */}
                    <div className="p-4 border-2 border-dashed border-gray-200 rounded-2xl mb-6 bg-white shadow-inner flex items-center justify-center h-48 w-48 relative group">
                      <svg className="w-full h-full text-blue-900" viewBox="0 0 100 100" fill="currentColor">
                        {/* Outer corners */}
                        <path d="M5,5 h30 v10 h-20 v20 h-10 z" />
                        <path d="M65,5 h30 v10 h-20 v20 h-10 z" />
                        <path d="M5,95 h30 v-10 h-20 v-20 h-10 z" />
                        
                        {/* QR Code matrix visual mockup */}
                        <rect x="15" y="15" width="10" height="10" />
                        <rect x="75" y="15" width="10" height="10" />
                        <rect x="15" y="75" width="10" height="10" />
                        
                        <rect x="40" y="15" width="8" height="8" />
                        <rect x="52" y="15" width="6" height="15" />
                        <rect x="40" y="30" width="15" height="5" />
                        
                        <rect x="15" y="45" width="10" height="6" />
                        <rect x="15" y="55" width="20" height="8" />
                        
                        <rect x="75" y="45" width="10" height="20" />
                        <rect x="45" y="45" width="20" height="10" />
                        <rect x="50" y="60" width="15" height="15" />
                        
                        <rect x="40" y="80" width="12" height="6" />
                        <rect x="65" y="75" width="8" height="10" />
                        <rect x="75" y="75" width="10" height="10" />
                      </svg>
                      {/* Decorative Pix Logo overlay in center */}
                      <div className="absolute bg-white p-2 rounded-lg shadow-md border border-gray-100 flex items-center justify-center">
                        <span className="text-xs font-black text-emerald-500 tracking-tight">pix</span>
                      </div>
                    </div>

                    {/* Copy Pix paste key */}
                    <div className="w-full max-w-lg mb-8">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Código Pix Copia e Cola</label>
                      <div className="flex bg-gray-50 border border-gray-200 rounded-xl overflow-hidden p-1">
                        <input
                          type="text"
                          readOnly
                          value={pixCode}
                          className="flex-1 bg-transparent text-sm text-gray-600 px-3 outline-none select-all truncate font-mono"
                        />
                        <button
                          onClick={() => handleCopy(pixCode, 'Código Pix copiado para a área de transferência!')}
                          className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-2.5 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                        >
                          <Copy size={16} /> Copiar
                        </button>
                      </div>
                    </div>

                    {/* Simulators */}
                    <div className="w-full border-t border-gray-100 pt-8 flex flex-col sm:flex-row gap-4 justify-center">
                      <button
                        onClick={() => executePayment(false)}
                        disabled={isProcessing}
                        className="px-6 py-3 border border-red-200 text-red-600 font-semibold rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        Simular falha de pagamento
                      </button>
                      <button
                        onClick={() => executePayment(true)}
                        disabled={isProcessing}
                        className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="animate-spin" size={18} /> Confirmando...
                          </>
                        ) : (
                          <>
                            <ShieldCheck size={18} /> Confirmar pagamento simulado
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* BOLETO TAB */}
                {paymentMethod === 'boleto' && (
                  <div className="flex flex-col items-center">
                    <p className="text-gray-600 text-center mb-8 max-w-md">
                      O boleto bancário será gerado abaixo<br></br>Você pode efetuar o pagamento dele em qualquer banco ou casa lotérica
                    </p>

                    {/* Barcode visual design */}
                    <div className="w-full max-w-md bg-gray-50 border border-gray-200 rounded-2xl p-6 mb-8 flex flex-col items-center">
                      {/* SVG Barcode drawing */}
                      <svg className="w-full h-16 text-gray-800 mb-4" viewBox="0 0 100 20" preserveAspectRatio="none">
                        <rect x="2" y="0" width="1.5" height="20" fill="currentColor"/>
                        <rect x="4.5" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="6" y="0" width="1" height="20" fill="currentColor"/>
                        <rect x="8" y="0" width="2" height="20" fill="currentColor"/>
                        <rect x="11" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="13" y="0" width="1.5" height="20" fill="currentColor"/>
                        <rect x="16" y="0" width="1" height="20" fill="currentColor"/>
                        <rect x="18" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="20" y="0" width="2.5" height="20" fill="currentColor"/>
                        <rect x="24" y="0" width="1" height="20" fill="currentColor"/>
                        <rect x="26.5" y="0" width="1.5" height="20" fill="currentColor"/>
                        <rect x="29" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="31" y="0" width="2" height="20" fill="currentColor"/>
                        <rect x="34" y="0" width="1" height="20" fill="currentColor"/>
                        <rect x="36.5" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="38" y="0" width="2" height="20" fill="currentColor"/>
                        <rect x="41.5" y="0" width="1.5" height="20" fill="currentColor"/>
                        <rect x="44" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="46" y="0" width="2" height="20" fill="currentColor"/>
                        <rect x="49" y="0" width="1" height="20" fill="currentColor"/>
                        <rect x="52" y="0" width="2.5" height="20" fill="currentColor"/>
                        <rect x="56" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="58" y="0" width="1.5" height="20" fill="currentColor"/>
                        <rect x="61" y="0" width="1" height="20" fill="currentColor"/>
                        <rect x="63" y="0" width="2" height="20" fill="currentColor"/>
                        <rect x="66" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="68" y="0" width="1.5" height="20" fill="currentColor"/>
                        <rect x="71" y="0" width="1" height="20" fill="currentColor"/>
                        <rect x="73" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="75" y="0" width="2.5" height="20" fill="currentColor"/>
                        <rect x="79" y="0" width="1.5" height="20" fill="currentColor"/>
                        <rect x="82" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="84" y="0" width="2" height="20" fill="currentColor"/>
                        <rect x="87.5" y="0" width="1" height="20" fill="currentColor"/>
                        <rect x="89.5" y="0" width="1.5" height="20" fill="currentColor"/>
                        <rect x="92" y="0" width="0.5" height="20" fill="currentColor"/>
                        <rect x="94.5" y="0" width="2" height="20" fill="currentColor"/>
                        <rect x="97.5" y="0" width="1" height="20" fill="currentColor"/>
                      </svg>
                      <div className="w-full flex items-center justify-between gap-2 border border-gray-200 rounded-lg p-3 bg-white">
                        <span className="text-xs font-mono text-gray-500 break-all select-all">{boletoLine}</span>
                        <button
                          onClick={() => handleCopy(boletoLine, 'Linha digitável copiada!')}
                          className="text-blue-600 hover:text-blue-700 p-1 hover:bg-gray-100 rounded-md transition-colors"
                          title="Copiar linha digitável"
                        >
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-4 mb-8">
                      <button
                        type="button"
                        onClick={() => toast.info('PDF do boleto simulado baixado!')}
                        className="px-5 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm"
                      >
                        <Download size={16} /> baixar boleto PDF
                      </button>
                    </div>

                    {/* Simulators */}
                    <div className="w-full border-t border-gray-100 pt-8 flex flex-col sm:flex-row gap-4 justify-center">
                      <button
                        onClick={() => executePayment(false)}
                        disabled={isProcessing}
                        className="px-6 py-3 border border-red-200 text-red-600 font-semibold rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        Simular falha no boleto
                      </button>
                      <button
                        onClick={() => executePayment(true)}
                        disabled={isProcessing}
                        className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="animate-spin" size={18} /> Confirmando...
                          </>
                        ) : (
                          <>
                            <ShieldCheck size={18} /> Confirmar pagamento do boleto
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* CREDIT CARD TAB */}
                {paymentMethod === 'card' && (
                  <div>
                    {/* Interactive credit card mockup */}
                    <div className="max-w-sm mx-auto mb-8 relative">
                      <div className="w-full h-48 bg-gradient-to-tr from-slate-900 via-slate-800 to-blue-900 rounded-2xl shadow-xl p-6 text-white flex flex-col justify-between border border-slate-700/50 backdrop-blur-sm relative overflow-hidden">
                        
                        {/* Background shapes for premium vibe */}
                        <div className="absolute -right-12 -top-12 w-40 h-40 bg-blue-500/10 rounded-full blur-2xl"></div>
                        <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl"></div>

                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Abadeus Card</span>
                            <div className="w-10 h-7 bg-amber-400/80 rounded-md mt-2 flex items-center justify-center border border-amber-300/30">
                              {/* chip representation */}
                              <div className="w-6 h-5 border border-amber-600/30 rounded flex flex-wrap p-0.5">
                                <div className="w-1/2 h-1/2 border-r border-b border-amber-600/30"></div>
                                <div className="w-1/2 h-1/2 border-b border-amber-600/30"></div>
                                <div className="w-1/2 h-1/2 border-r border-amber-600/30"></div>
                                <div className="w-1/2 h-1/2"></div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Mock Card Brand Logo */}
                          <div className="flex gap-1 items-center">
                            <div className="h-6 w-6 rounded-full bg-red-500/80 -mr-2"></div>
                            <div className="h-6 w-6 rounded-full bg-amber-500/80"></div>
                          </div>
                        </div>

                        {/* Card Number display */}
                        <div className="text-xl font-mono tracking-widest text-center my-3 text-slate-100">
                          {cardData.number || '•••• •••• •••• ••••'}
                        </div>

                        <div className="flex justify-between items-end">
                          <div>
                            <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">Titular</div>
                            <div className="text-xs font-semibold tracking-wide truncate max-w-[200px]">
                              {cardData.name || 'NOME DO TITULAR'}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">Validade</div>
                            <div className="text-xs font-semibold tracking-wider font-mono">
                              {cardData.expiry || 'MM/AA'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Credit Card inputs form */}
                    <form onSubmit={(e) => { e.preventDefault(); executePayment(true); }} className="space-y-5 max-w-md mx-auto">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                          <CardIcon size={16} className="text-gray-400" />
                          Número do cartão *
                        </label>
                        <input
                          type="text"
                          name="number"
                          value={cardData.number}
                          onChange={handleCardInputChange}
                          placeholder="0000 0000 0000 0000"
                          required
                          className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                          <User size={16} className="text-gray-400" />
                          Nome impresso no cartão *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={cardData.name}
                          onChange={handleCardInputChange}
                          placeholder="Ex: Zé da Silva"
                          required
                          className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                            <Calendar size={16} className="text-gray-400" />
                            Validade (MM/AA) *
                          </label>
                          <input
                            type="text"
                            name="expiry"
                            value={cardData.expiry}
                            onChange={handleCardInputChange}
                            placeholder="12/29"
                            required
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                            <Lock size={16} className="text-gray-400" />
                            CVV *
                          </label>
                          <input
                            type="password"
                            name="cvv"
                            value={cardData.cvv}
                            onChange={handleCardInputChange}
                            placeholder="***"
                            required
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                          />
                        </div>
                      </div>

                      {/* Simulator warning info */}
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-amber-800 text-xs mt-6">
                        <AlertCircle className="shrink-0 h-5 w-5 text-amber-600" />
                        <div>
                          <strong className="font-semibold block mb-0.5">Ambiente de testes/simulação</strong>
                          Os dados do cartão acima não serão validados em gateways reais. Digite qualquer dado fictício para testar
                        </div>
                      </div>

                      <div className="border-t border-gray-100 pt-6 flex flex-col sm:flex-row gap-4 justify-end">
                        <button
                          type="button"
                          onClick={() => executePayment(false)}
                          disabled={isProcessing}
                          className="px-6 py-3 border border-red-200 text-red-600 font-semibold rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50"
                        >
                          Simular recusa de cartão
                        </button>
                        <button
                          type="submit"
                          disabled={isProcessing}
                          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                        >
                          {isProcessing ? (
                            <>
                              <Loader2 className="animate-spin" size={18} /> Processando...
                            </>
                          ) : (
                            <>
                              Pagar R$ {order.total.toFixed(2).replace('.', ',')}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* Sticky Order Info Sidebar */}
          <div className="w-full lg:w-1/3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100">Resumo do pedido</h3>
              
              <div className="max-h-60 overflow-y-auto mb-4 pr-1 scrollbar-thin">
                {order.items?.map(item => (
                  <div key={item.id} className="py-2.5 flex gap-3 items-center text-sm">
                    {item.product?.imageUrl && (
                      <img 
                        src={getImageUrl(item.product.imageUrl)} 
                        alt={item.product.name} 
                        className="w-10 h-10 object-cover rounded-lg border border-gray-100 bg-gray-50"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    )}
                    <div className="flex-1 min-w-0 text-left">
                      <p className="font-semibold text-gray-800 truncate">{item.product?.name || 'Produto'}</p>
                      <p className="text-gray-500 text-xs">{item.quantity}x • R$ {item.price.toFixed(2).replace('.', ',')}</p>
                    </div>
                    <span className="font-medium text-gray-800">
                      R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                ))}
              </div>

              {order.address && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-4 text-xs text-left">
                  <p className="font-bold text-gray-500 uppercase tracking-wider mb-1">Endereço de entrega</p>
                  <p className="text-gray-700 leading-relaxed break-words">{order.address}</p>
                </div>
              )}

              <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
                <span className="font-bold text-gray-900">Total a pagar</span>
                <span className="text-xl font-extrabold text-blue-600">
                  R$ {order.total.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
