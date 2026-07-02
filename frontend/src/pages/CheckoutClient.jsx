import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';
import { AuthContext } from '../contexts/AuthContext';
import ClientNavbar from '../components/ClientNavbar';
import { CheckCircle, Truck } from 'lucide-react';

export default function CheckoutClient() {
  const { cartItems, cartTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold mb-4">Seu carrinho está vazio!</h2>
        <Link to="/" className="text-blue-600 hover:underline">Voltar para a vitrine</Link>
      </div>
    );
  }

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    // Captura os dados do formulário
    const formData = new FormData(e.target);
    const address = `${formData.get('street')}, ${formData.get('number')} - CEP: ${formData.get('cep')}`;

    const orderData = {
      items: cartItems.map(item => ({
        productId: item.id,
        quantity: item.quantity
      })),
      address: address
    };

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });

      const data = await response.json();

      if (response.ok) {
        clearCart();
        alert('Pedido realizado com sucesso!');
        navigate('/dashboard');
      } else {
        alert(data.error || 'Erro ao processar o pedido. Tente novamente mais tarde!');
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('Falha na comunicação com o servidor. Tente novamente mais tarde!');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ClientNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Finalizar compra</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Formulário de Entrega (Esquerda) */}
          <div className="w-full lg:w-2/3">
            <form onSubmit={handleConfirmOrder} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Truck className="text-blue-600" />
                Endereço de ntrega
              </h2>
              e
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome completo</label>
                  <input type="text" defaultValue={user?.name || ''} required className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rua</label>
                  <input type="text" required placeholder="Ex: Rua das Flores" className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
                  <input type="text" required className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                  <input type="text" required className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isProcessing}
                className="mt-8 w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl shadow-md transition-colors flex justify-center items-center gap-2 disabled:opacity-70"
              >
                {isProcessing ? 'Processando Pedido...' : <><CheckCircle /> Confirmar e pagar</>}
              </button>
            </form>
          </div>

          {/* Resumo Fixo (Direita) */}
          <div className="w-full lg:w-1/3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">Resumo da compra</h3>
              <div className="divide-y divide-gray-100 mb-4">
                {cartItems.map(item => (
                  <div key={item.id} className="py-3 flex justify-between text-sm text-gray-600">
                    <span className="truncate pr-4">{item.quantity}x {item.name}</span>
                    <span className="font-medium">R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-200 pt-4 flex justify-between items-center">
                <span className="font-bold text-gray-900">Total</span>
                <span className="text-xl font-extrabold text-blue-600">R$ {cartTotal.toFixed(2).replace('.', ',')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}