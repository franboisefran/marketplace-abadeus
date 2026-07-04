import React, { useContext } from 'react';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const CartPage = () => {
    const { cartItems, removeFromCart, updateQuantity, cartTotal } = useContext(CartContext);

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-12 rounded-2xl shadow-sm text-center border border-gray-100">
          <ShoppingBag size={64} className="mx-auto text-gray-300 mb-6" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Seu carrinho está vazio</h2>
          <p className="text-gray-500 mb-8">Parece que você ainda não adicionou nenhum item</p>
          <Link to="/" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all">
            Ir para a vitrine
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-8">
        <Link to="/" className="text-gray-500 hover:text-blue-600 flex items-center gap-2 mb-4">
          <ArrowLeft size={18} /> Continuar comprando
        </Link>
        <h1 className="text-3xl font-extrabold text-gray-900">Meu carrinho</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Lista de itens */}
        <div className="md:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
              <img src={`http://localhost:3000${item.imageUrl}`} alt={item.name} className="w-20 h-20 rounded-lg object-cover bg-gray-100" />
              
              <div className="flex-grow">
                <h3 className="font-bold text-gray-900">{item.name}</h3>
                <p className="text-blue-600 font-bold mt-1">R$ {Number(item.price).toFixed(2).replace('.', ',')}</p>
              </div>

              <div className="flex items-center gap-3">
                <button 
                    type="button"
                    onClick={(e) => {
                    e.stopPropagation();
                    updateQuantity(item.id, item.quantity - 1);
                    }} 
                    className="p-1 rounded-md hover:bg-gray-100"
                >
                    <Minus size={16} />
                </button>

                <span className="font-bold w-8 text-center">{item.quantity}</span>

                <button 
                    type="button" 
                    onClick={(e) => {
                    e.stopPropagation();
                    updateQuantity(item.id, item.quantity + 1);
                    }} 
                    className="p-1 rounded-md hover:bg-gray-100">
                    <Plus size={16} />
                </button>
                </div>

              <button onClick={() => removeFromCart(item.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        {/* Resumo do pedido */}
        <div className="space-y-4 mb-6">
            <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-bold text-gray-900">R$ {cartTotal.toFixed(2).replace('.', ',')}</span>
            </div>
            <div className="border-t border-gray-100 pt-4 flex justify-between">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-xl font-extrabold text-blue-600">R$ {cartTotal.toFixed(2).replace('.', ',')}</span>
            </div>
            </div>

          <Link to="/checkout" className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all text-center block">
            Finalizar compra
          </Link>
        </div>
      </div>
  );
};

export default CartPage;