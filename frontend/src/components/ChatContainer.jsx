import React, { useState, useEffect, useRef, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { CartContext } from '../contexts/CartContext';
import api from '../services/api';
import { toast } from 'sonner';
import { 
  Send, Search, MessageSquare, Store, ShoppingBag, 
  User, Clock, AlertCircle, ArrowLeft, Tags, Check, X 
} from 'lucide-react';
import { formatPrice, getImageUrl } from '../utils/formatters';

export default function ChatContainer() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeParamId = searchParams.get('id');
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const messagesEndRef = useRef(null);
  const activeConversationRef = useRef(activeConversation);

  // Estados e Handlers para Contra-oferta e Oferta
  const [counterOfferId, setCounterOfferId] = useState(null);
  const [counterOfferValue, setCounterOfferValue] = useState('');

  const handleOfferAction = async (messageId, action) => {
    try {
      const res = await api.post(`/chat/messages/${messageId}/offer-action`, { action });
      
      // Atualiza a mensagem original no estado local
      setMessages(prev => prev.map(m => {
        if (m.id === messageId) {
          return { ...m, offerStatus: res.data.updatedMessage.offerStatus };
        }
        return m;
      }));

      // Insere a mensagem de sistema no histórico local
      setMessages(prev => [...prev, res.data.systemMessage]);
      toast.success(action === 'ACCEPT' ? 'Proposta aceita!' : 'Proposta recusada');
    } catch (err) {
      console.error('Erro ao processar ação de oferta:', err);
      toast.error('Erro ao responder à proposta. Tente novamente!');
    }
  };

  const handleSendCounterOffer = async (e, originalMessageId) => {
    e.preventDefault();
    const cleanValue = counterOfferValue.replace(/\./g, '').replace(',', '.');
    if (!counterOfferValue || isNaN(parseFloat(cleanValue))) {
      toast.warning('Por favor, insira um valor válido!');
      return;
    }

    const value = parseFloat(cleanValue);
    if (value <= 0) {
      toast.warning('O valor deve ser maior que zero!');
      return;
    }

    try {
      const res = await api.post(`/chat/conversations/${activeConversation.id}/counter-offer`, {
        amount: value,
        originalMessageId
      });

      // Atualiza a proposta original localmente para COUNTERED
      setMessages(prev => prev.map(m => {
        if (m.id === originalMessageId) {
          return { ...m, offerStatus: 'COUNTERED' };
        }
        return m;
      }));

      // Adiciona a contra-proposta
      setMessages(prev => [...prev, res.data]);

      setCounterOfferId(null);
      setCounterOfferValue('');
      toast.success('Contra-proposta enviada com sucesso!');
    } catch (err) {
      console.error('Erro ao enviar contra-proposta:', err);
      toast.error('Erro ao enviar contra-proposta. Tente novamente!');
    }
  };

  const renderOfferCard = (msg, isMine) => {
    const isCounter = msg.type === 'COUNTER_OFFER';
    const amountStr = msg.offerAmount ? msg.offerAmount.toFixed(2).replace('.', ',') : '0,00';
    
    let statusText = 'Pendente';
    let statusColor = 'bg-orange-50 text-orange-600 border-orange-200';
    
    if (msg.offerStatus === 'ACCEPTED') {
      statusText = 'Aceita';
      statusColor = 'bg-green-50 text-green-600 border-green-200';
    } else if (msg.offerStatus === 'REJECTED') {
      statusText = 'Recusada';
      statusColor = 'bg-red-50 text-red-600 border-red-200';
    } else if (msg.offerStatus === 'COUNTERED') {
      statusText = 'Substituída';
      statusColor = 'bg-gray-100 text-gray-500 border-gray-200';
    }

    return (
      <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} w-full`}>
        <div className={`max-w-[85%] sm:max-w-[70%] rounded-2xl p-4 shadow-sm border text-sm ${
          isMine 
            ? 'bg-blue-50/40 border-blue-100 rounded-tr-none' 
            : 'bg-white border-gray-200 rounded-tl-none'
        }`}>
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-100">
            <Tags className="text-orange-500" size={16} />
            <span className="font-bold text-gray-800">
              {isCounter ? 'Contra-proposta' : 'Oferta de Preço'}
            </span>
            <span className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColor}`}>
              {statusText}
            </span>
          </div>

          <p className="text-gray-500 text-xs mb-3">
            {isMine 
              ? `Você propôs R$ ${amountStr} por esta peça.`
              : `${msg.sender?.name || 'O outro usuário'} propôs R$ ${amountStr} por esta peça.`
            }
          </p>

          <div className="text-2xl font-extrabold text-orange-500 mb-3">
            R$ {amountStr}
          </div>

          {msg.offerStatus === 'ACCEPTED' && Number(user?.id) === Number(activeConversation?.clientId) && (
            <button
              onClick={() => {
                if (activeConversation?.product) {
                  const negotiatedPrice = Number(msg.offerAmount);
                  addToCart({ ...activeConversation.product, price: negotiatedPrice }, 1);
                  toast.success(`"${activeConversation.product.name}" adicionado ao carrinho por R$ ${amountStr}!`);
                  navigate('/cart');
                } else {
                  toast.error('Produto não encontrado nesta conversa');
                }
              }}
              className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
            >
              <ShoppingBag size={14} />
              Comprar por R$ {amountStr}
            </button>
          )}

          {!isMine && msg.offerStatus === 'PENDING' && (
            <div className="space-y-2.5 pt-2 border-t border-gray-100 mt-2">
              <div className="flex gap-2">
                <button
                  onClick={() => handleOfferAction(msg.id, 'ACCEPT')}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1 transition shadow-sm cursor-pointer"
                >
                  <Check size={12} />
                  Aceitar
                </button>
                <button
                  onClick={() => handleOfferAction(msg.id, 'REJECT')}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1 transition shadow-sm cursor-pointer"
                >
                  <X size={12} />
                  Recusar
                </button>
              </div>
              <button
                onClick={() => {
                  setCounterOfferId(msg.id);
                  setCounterOfferValue('');
                }}
                className="w-full bg-white hover:bg-gray-50 text-blue-600 border border-blue-200 font-bold py-1.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1 transition cursor-pointer"
              >
                Fazer Contra-proposta
              </button>
            </div>
          )}

          {counterOfferId === msg.id && (
            <form 
              onSubmit={(e) => handleSendCounterOffer(e, msg.id)}
              className="mt-3 pt-3 border-t border-gray-100 space-y-2 animate-in fade-in slide-in-from-top-1 duration-150"
            >
              <label className="block text-[10px] font-bold text-gray-600">Propor contra-oferta de:</label>
              <div className="flex gap-1.5">
                <div className="relative flex-1">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-bold">R$</span>
                  <input
                    type="text"
                    value={counterOfferValue}
                    onChange={(e) => setCounterOfferValue(formatPrice(e.target.value))}
                    placeholder="0,00"
                    required
                    autoFocus
                    className="w-full border border-gray-300 rounded-lg py-1.5 pl-8 pr-2 text-xs font-bold outline-none focus:ring-1 focus:ring-blue-500 bg-gray-50 focus:bg-white transition"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer"
                >
                  Enviar
                </button>
                <button
                  type="button"
                  onClick={() => setCounterOfferId(null)}
                  className="border border-gray-300 text-gray-700 font-bold px-2 py-1.5 rounded-lg text-xs hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <div className="text-[9px] text-gray-400 text-right mt-2">
            {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </div>
        </div>
      </div>
    );
  };

  // Sincroniza a referência da conversa ativa para uso dentro dos callbacks do SSE
  useEffect(() => {
    activeConversationRef.current = activeConversation;
  }, [activeConversation]);

  // Carrega a lista de conversas
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoadingConversations(true);
        const res = await api.get('/chat/conversations');
        setConversations(res.data);
        
        // Se houver um ID na URL, define a conversa ativa
        if (activeParamId) {
          const found = res.data.find(c => c.id === parseInt(activeParamId));
          if (found) {
            setActiveConversation(found);
          }
        }
      } catch (err) {
        console.error('Erro ao buscar conversas:', err);
        toast.error('Erro ao carregar conversas. Tente novamente mais tarde!');
      } finally {
        setLoadingConversations(false);
      }
    };

    fetchConversations();
  }, [activeParamId]);

  // Carrega mensagens quando a conversa ativa muda
  useEffect(() => {
    if (!activeConversation) return;

    const fetchMessages = async () => {
      try {
        setLoadingMessages(true);
        const res = await api.get(`/chat/conversations/${activeConversation.id}/messages`);
        setMessages(res.data);
      } catch (err) {
        console.error('Erro ao buscar mensagens:', err);
        toast.error('Erro ao carregar mensagens. Tente novamente mais tarde!');
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [activeConversation]);

  // Conecta ao fluxo Server-Sent Events (SSE) para tempo real
  useEffect(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) return;

    const eventSource = new EventSource(`${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/chat/stream?token=${token}`);

    // Recebe mensagens em tempo real
    eventSource.addEventListener('message', (event) => {
      const data = JSON.parse(event.data);
      const { message, conversationId } = data;

      // Se a mensagem pertence à conversa ativa, insere na tela
      if (activeConversationRef.current && activeConversationRef.current.id === conversationId) {
        setMessages(prev => {
          // Evita mensagens duplicadas
          if (prev.some(m => m.id === message.id)) return prev;
          return [...prev, message];
        });
      }

      // Atualiza a lista de conversas com a última mensagem
      setConversations(prevConversations => {
        return prevConversations.map(c => {
          if (c.id === conversationId) {
            return {
              ...c,
              lastMessageText: message.text,
              lastMessageAt: message.createdAt
            };
          }
          return c;
        }).sort((a, b) => {
          const dateA = a.lastMessageAt ? new Date(a.lastMessageAt) : new Date(a.updatedAt);
          const dateB = b.lastMessageAt ? new Date(b.lastMessageAt) : new Date(b.updatedAt);
          return dateB - dateA;
        });
      });
    });

    // Recebe notificações de novas mensagens
    eventSource.addEventListener('notification', (event) => {
      const data = JSON.parse(event.data);
      const { senderName, text, conversationId } = data;

      // Só exibe Toast se não for da conversa ativa
      if (!activeConversationRef.current || activeConversationRef.current.id !== conversationId) {
        toast.info(`Nova mensagem de ${senderName}`, {
          description: text.substring(0, 60) + (text.length > 60 ? '...' : ''),
          action: {
            label: 'Abrir',
            onClick: () => {
              setSearchParams({ id: conversationId });
              // Localiza e abre a conversa
              setConversations(prev => {
                const found = prev.find(c => c.id === conversationId);
                if (found) {
                  setActiveConversation(found);
                }
                return prev;
              });
            }
          }
        });
      }
    });

    eventSource.onerror = (err) => {
      console.warn('Conexão SSE pendente de reconexão...', err);
    };

    return () => {
      eventSource.close();
    };
  }, [setSearchParams]);

  // Rola até o final do chat quando novas mensagens chegam
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loadingMessages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim() || !activeConversation) return;

    const text = newMessageText;
    setNewMessageText('');

    try {
      const res = await api.post(`/chat/conversations/${activeConversation.id}/messages`, { text });
      
      // Adiciona mensagem localmente
      setMessages(prev => [...prev, res.data]);

      // Atualiza na conversa localmente
      setConversations(prevConversations => {
        return prevConversations.map(c => {
          if (c.id === activeConversation.id) {
            return {
              ...c,
              lastMessageText: text,
              lastMessageAt: new Date().toISOString()
            };
          }
          return c;
        }).sort((a, b) => {
          const dateA = a.lastMessageAt ? new Date(a.lastMessageAt) : new Date(a.updatedAt);
          const dateB = b.lastMessageAt ? new Date(b.lastMessageAt) : new Date(b.updatedAt);
          return dateB - dateA;
        });
      });
    } catch (err) {
      console.error('Erro ao enviar mensagem:', err);
      toast.error('Erro ao enviar mensagem. Tente novamente!');
      setNewMessageText(text); // Restaura o texto
    }
  };

  const getChatPartner = (conv) => {
    if (user.role === 'CLIENT') {
      return {
        name: conv.store?.name || conv.merchant?.name || 'Lojista',
        avatar: getImageUrl(conv.store?.logoUrl || conv.merchant?.avatarUrl),
        isStore: true
      };
    } else {
      return {
        name: conv.client?.name || 'Cliente',
        avatar: getImageUrl(conv.client?.avatarUrl),
        isStore: false
      };
    }
  };

  // Filtra as conversas pela pesquisa
  const filteredConversations = conversations.filter(conv => {
    const partner = getChatPartner(conv);
    const searchMatch = partner.name.toLowerCase().includes(searchQuery.toLowerCase());
    const productMatch = conv.product?.name.toLowerCase().includes(searchQuery.toLowerCase()) || false;
    return searchMatch || productMatch;
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex h-[calc(100vh-12rem)] min-h-[500px]">
      
      {/* Barra Lateral do Chat (Lista de conversas) */}
      <div className={`w-full md:w-80 flex flex-col border-r border-gray-100 ${activeConversation ? 'hidden md:flex' : 'flex'}`}>
        
        {/* Header e Busca */}
        <div className="p-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <MessageSquare className="text-blue-600" size={20} />
            Mensagens
          </h2>
          <div className="relative">
            <Search className="absolute inset-y-0 left-3 h-4 w-4 text-gray-400 my-auto" />
            <input
              type="text"
              placeholder="Buscar conversas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-xl bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>
        </div>

        {/* Lista de conversas */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {loadingConversations ? (
            <div className="p-4 text-center text-sm text-gray-400">Carregando conversas...</div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-400 flex flex-col items-center gap-2">
              <AlertCircle size={24} className="text-gray-300" />
              <span>Nenhuma conversa encontrada.</span>
            </div>
          ) : (
            filteredConversations.map(conv => {
              const partner = getChatPartner(conv);
              const isActive = activeConversation?.id === conv.id;
              return (
                <button
                  key={conv.id}
                  onClick={() => {
                    setActiveConversation(conv);
                    setSearchParams({ id: conv.id });
                  }}
                  className={`w-full text-left p-4 flex gap-3 hover:bg-gray-50 transition-colors ${isActive ? 'bg-blue-50/80 hover:bg-blue-50 border-l-4 border-blue-500' : ''}`}
                >
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex-shrink-0 flex items-center justify-center overflow-hidden border border-gray-200">
                    {partner.avatar ? (
                      <img src={partner.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : partner.isStore ? (
                      <Store size={18} className="text-gray-500" />
                    ) : (
                      <User size={18} className="text-gray-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <h4 className="text-sm font-bold text-gray-900 truncate">{partner.name}</h4>
                      {conv.lastMessageAt && (
                        <span className="text-[10px] text-gray-400 whitespace-nowrap">
                          {new Date(conv.lastMessageAt).toLocaleDateString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 truncate mb-1">
                      {conv.lastMessageText || <span className="italic text-gray-400">Nenhuma mensagem ainda</span>}
                    </p>
                    {conv.product && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md truncate max-w-full">
                        <ShoppingBag size={10} />
                        {conv.product.name}
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Janela do Chat Ativo */}
      <div className={`flex-1 flex flex-col bg-gray-50/30 ${!activeConversation ? 'hidden md:flex items-center justify-center p-8' : 'flex'}`}>
        {activeConversation ? (
          <>
            {/* Header da conversa ativa */}
            <div className="p-4 border-b border-gray-100 bg-white flex items-center gap-3">
              <button 
                onClick={() => {
                  setActiveConversation(null);
                  setSearchParams({});
                }} 
                className="p-1 text-gray-500 hover:text-blue-600 md:hidden"
              >
                <ArrowLeft size={20} />
              </button>
              
              <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200">
                {getChatPartner(activeConversation).avatar ? (
                  <img src={getChatPartner(activeConversation).avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : getChatPartner(activeConversation).isStore ? (
                  <Store size={18} className="text-gray-500" />
                ) : (
                  <User size={18} className="text-gray-500" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-gray-900 truncate">
                  {getChatPartner(activeConversation).name}
                </h3>
                {activeConversation.product && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="font-semibold text-blue-600">Referente a:</span>
                    <span className="truncate">{activeConversation.product.name}</span>
                    <span className="font-bold text-gray-800">
                      R$ {activeConversation.product.price.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Histórico de Mensagens */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {loadingMessages ? (
                <div className="text-center text-sm text-gray-400 py-4">Carregando mensagens...</div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-sm text-gray-400 gap-2 p-8">
                  <MessageSquare size={32} className="text-gray-300 animate-pulse" />
                  <p>Inicie a conversa enviando uma mensagem abaixo!</p>
                </div>
              ) : (
                messages.map(msg => {
                  const isMine = msg.senderId === user.id;

                  if (msg.type === 'OFFER' || msg.type === 'COUNTER_OFFER' || msg.type === 'SYSTEM') {
                    if(msg.type === 'SYSTEM') {
                      return (
                         <div key={msg.id} className="w-full flex justify-center my-2">
                           <span className="bg-gray-100 text-gray-500 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-gray-200">
                             {msg.text.replace('[SISTEMA] ', '')}
                           </span>
                         </div>
                      )
                    }
                    return renderOfferCard(msg, isMine);
                  }

                  return (
                    <div 
                      key={msg.id} 
                      className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm text-sm ${
                        isMine 
                          ? 'bg-blue-600 text-white rounded-tr-none' 
                          : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                      }`}>
                        <p className="leading-relaxed break-words">{msg.text}</p>
                        <div className={`text-[9px] mt-1.5 text-right ${
                          isMine ? 'text-blue-100' : 'text-gray-400'
                        }`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input de Mensagem */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 flex gap-2">
              <input
                type="text"
                value={newMessageText}
                onChange={(e) => setNewMessageText(e.target.value)}
                placeholder="Digite sua mensagem..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={!newMessageText.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <Send size={18} />
              </button>
            </form>
          </>
        ) : (
          <div className="text-center text-gray-400 flex flex-col items-center gap-3">
            <MessageSquare size={48} className="text-gray-200" />
            <p className="text-sm font-medium">Selecione uma conversa para começar a falar</p>
          </div>
        )}
      </div>

    </div>
  );
}