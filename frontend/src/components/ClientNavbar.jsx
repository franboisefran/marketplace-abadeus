import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';
import { AuthContext } from '../contexts/AuthContext'; 
import { Search, User, ShoppingCart, ChevronDown, Package, UserCircle, LogOut, Bell, MessageSquare } from 'lucide-react';

export default function ClientNavbar() {
  const { cartCount } = useContext(CartContext);
  const { user, logout } = useContext(AuthContext); 
  const navigate = useNavigate();
  const [hasNotification, setHasNotification] = useState(false);
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout(); 
    setIsDropdownOpen(false);
    navigate('/'); 
  };

  useEffect(() => {
    if (!user) return;

    const token = localStorage.getItem('token'); 
    if (!token) return;

    const eventSource = new EventSource(`http://localhost:3000/api/chat/stream?token=${token}`);

    eventSource.onopen = () => console.log("Conexão SSE estabelecida!");

    eventSource.addEventListener('notification', (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'NEW_MESSAGE') {
          setHasNotification(true);
        }
      } catch (e) {
        console.error("Erro ao processar notificação:", e);
      }
    });

    eventSource.onerror = (err) => {
      console.error("Erro na conexão SSE:", err);
      eventSource.close();
    };

    return () => eventSource.close();
  }, [user]);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Nome do Marketplace */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-bold text-blue-600 tracking-tight">
              Marketplace <span className="text-orange-500">Abadeus</span>
            </Link>
          </div>

          {/* Barra de pesquisa */}
          <div className="hidden sm:block flex-1 max-w-2xl mx-8">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition"
                placeholder="Buscar produtos ou lojas"
              />
            </div>
          </div>

          {/* Menus e Ações da Direita */}
          <div className="flex items-center space-x-5">
            
            {/* CTA para captar novos lojistas */}
            <Link to="/register" className="hidden md:block text-orange-500 hover:text-orange-600 font-bold text-sm transition">
              Venda seu produto
            </Link>

            <Link to="/stores" className="hidden sm:block text-gray-600 hover:text-blue-600 font-medium text-sm transition">
              Nossas lojas
            </Link>

            <div className="flex items-center space-x-2">
              {/* Ícone de Notificações/Chat */}
              <Link to="/chat" className="relative p-2 text-gray-600 hover:text-blue-600 transition">
                  <Bell size={24} />
                  {hasNotification && (
                      <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-500 rounded-full">
                          !
                      </span>
                  )}
              </Link>

              {/* Ícone do carrinho */}
              <Link to="/cart" className="relative p-2 text-gray-600 hover:text-blue-600 transition">
                  <ShoppingCart size={24} />
                  {cartCount > 0 && (
                      <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-orange-500 rounded-full">
                      {cartCount}
                      </span>
                  )}
              </Link>
            </div>

            {/* Divisor vertical */}
            <div className="h-6 w-px bg-gray-300 hidden sm:block"></div>

            {/* Renderização condicional */}
            {user ? (
              <div className="relative">
                <button 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition focus:outline-none"
                >
                  <User size={24} />
                  <span className="hidden sm:block text-sm font-medium">
                    Olá, {user.name ? user.name.split(' ')[0] : 'Cliente'}
                  </span>
                  <ChevronDown size={16} className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-48 bg-white border border-gray-100 rounded-xl shadow-lg py-2 z-50">
                    <Link 
                      to="/profile" 
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                    >
                      <UserCircle size={18} />
                      Meu perfil
                    </Link>
                    
                    <Link 
                      to="/orders" 
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                    >
                      <Package size={18} />
                      Meus pedidos
                    </Link>

                    {/* Mensagens */}
                    <Link 
                      to="/chat" 
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                    >
                      <MessageSquare size={18} />
                      Mensagens
                    </Link>
                    
                    <div className="border-t border-gray-100 my-1"></div>
                    
                    <button 
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={18} />
                      Sair
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition">
                <User size={24} />
                <span className="hidden sm:block text-sm font-medium">Entrar</span>
              </Link>
            )}
            
          </div>
        </div>
      </div>
    </nav>
  );
}