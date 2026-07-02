import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';
// Importe o seu AuthContext (ajuste o caminho se necessário)
import { AuthContext } from '../contexts/AuthContext'; 
import ClientNavbar from '../components/ClientNavbar';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

export default function CartClient() {
  const { cartItems, addToCart, removeFromCart, clearCart, cartTotal } = useContext(CartContext);
  
  // Puxando o estado de autenticação (ajuste o nome da variável se no seu contexto for diferente, ex: 'user')
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (user) {
      navigate('/checkout'); 
    } else {
      alert('Para finalizar a compra, por favor, faça o login');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <ClientNavbar />

      <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8 flex items-center gap-3">
          <ShoppingBag className="text-blue-600" size={32} />
          Seu Carrinho
        </h1>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center flex flex-col items-center">
            <ShoppingBag size={64} className="text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-700 mb-2">Seu carrinho está vazio</h2>
            <p className="text-gray-500 mb-8">Parece que você ainda não escolheu nenhum produto.</p>
            <Link 
              to="/" 
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl transition"
            >
              Continuar Comprando
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Lista de Produtos (Esquerda) */}
            <div className="w-full lg:w-2/3 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-100 hidden sm:grid grid-cols-12 gap-4 text-sm font-semibold text-gray-500 uppercase tracking-wider">
                <div className="col-span-6">Produto</div>
                <div className="col-span-3 text-center">Quantidade</div>
                <div className="col-span-3 text-right">Subtotal</div>
              </div>

              <div className="divide-y divide-gray-100">
                {cartItems.map(item => (
                  <div key={item.id} className="p-6 flex flex-col sm:grid sm:grid-cols-12 gap-4 items-center">
                    
                    {/* Imagem e Nome */}
                    <div className="col-span-6 flex items-center gap-4 w-full">
                      <div className="w-20 h-20 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <ShoppingBag size={24} className="text-gray-400" />
                        )}
                      </div>
                      <div className="flex flex-col flex-grow">
                        <Link to={`/product/${item.id}`} className="font-bold text-gray-900 hover:text-blue-600 transition line-clamp-2">
                          {item.name}
                        </Link>
                        <span className="text-xs text-gray-500 mt-1">R$ {item.price.toFixed(2).replace('.', ',')} unit.</span>
                      </div>
                    </div>

                    {/* Controles de Quantidade */}
                    <div className="col-span-3 flex justify-center w-full mt-4 sm:mt-0">
                      <div className="flex items-center border border-gray-300 rounded-lg bg-white">
                        <button 
                          onClick={() => item.quantity > 1 ? addToCart(item, -1) : removeFromCart(item.id)}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-l-lg transition"
                        >
                          {item.quantity === 1 ? <Trash2 size={16} className="text-red-500" /> : <Minus size={16} />}
                        </button>
                        <span className="w-10 text-center font-medium text-gray-900">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => addToCart(item, 1)}
                          disabled={item.quantity >= item.stock}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-r-lg transition disabled:opacity-50"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Subtotal do Item e Remover */}
                    <div className="col-span-3 flex justify-between sm:justify-end items-center w-full mt-4 sm:mt-0">
                      <span className="sm:hidden text-sm text-gray-500 font-medium">Subtotal:</span>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-gray-900">
                          R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                        </span>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="hidden sm:flex text-gray-400 hover:text-red-500 transition"
                          title="Remover produto"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
              
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                <button 
                  onClick={clearCart}
                  className="text-sm font-medium text-red-500 hover:text-red-600 transition flex items-center gap-1"
                >
                  <Trash2 size={16} />
                  Esvaziar carrinho
                </button>
              </div>
            </div>

            {/* Resumo do Pedido (Direita) */}
            <div className="w-full lg:w-1/3">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Resumo do Pedido</h2>
                
                <div className="flex justify-between items-center mb-4 text-gray-600">
                  <span>Subtotal dos produtos</span>
                  <span className="font-medium">R$ {cartTotal.toFixed(2).replace('.', ',')}</span>
                </div>
                
                <div className="flex justify-between items-center mb-6 text-gray-600">
                  <span>Frete</span>
                  <span className="text-sm text-blue-600 font-medium">Calculado no checkout</span>
                </div>
                
                <div className="border-t border-gray-200 pt-4 mb-8 flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Total</span>
                  <span className="text-2xl font-extrabold text-blue-600">
                    R$ {cartTotal.toFixed(2).replace('.', ',')}
                  </span>
                </div>
                
                <button 
                  onClick={handleCheckout}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-6 rounded-xl shadow-md transition-colors text-lg"
                >
                  Finalizar Compra
                </button>
                
                <Link to="/" className="block text-center mt-4 text-sm font-medium text-blue-600 hover:underline">
                  ou continuar comprando
                </Link>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}