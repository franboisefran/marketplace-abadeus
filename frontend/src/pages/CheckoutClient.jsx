import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';
import { AuthContext } from '../contexts/AuthContext';
import ClientNavbar from '../components/ClientNavbar';
import { CheckCircle, Truck, FileText, MapPin } from 'lucide-react';

export default function CheckoutClient() {
  const { cartItems, cartTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('new');

  const [formData, setFormData] = useState({
    document: '',
    cep: '',
    street: '',
    number: '',
    neighborhood: '',
    city: '',
    uf: ''
  });

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const response = await fetch('http://localhost:3000/api/users/profile', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.addresses && data.addresses.length > 0) {
            setSavedAddresses(data.addresses);
            
            const defaultAddr = data.addresses.find(a => a.isDefault) || data.addresses[0];
            handleSelectSavedAddress(defaultAddr);
          }
        }
      } catch (error) {
        console.error('Erro ao buscar endereços:', error);
      }
    };

    if (user) {
      fetchAddresses();
    }
  }, [user]);

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setFormData(prev => ({
      ...prev,
      cep: addr.zipCode || '',
      street: addr.street || '',
      number: addr.number || '',
      neighborhood: addr.neighborhood || '',
      city: addr.city || '',
      uf: addr.state || '',
    }));
  };

  const handleSelectNew = () => {
    setSelectedAddressId('new');
    setFormData(prev => ({
      ...prev, cep: '', street: '', number: '', neighborhood: '', city: '', uf: ''
    }));
  };

  const handleInputChange = (e) => {
    let { name, value } = e.target;

    if (name === 'number') {
      value = value.replace(/\D/g, '');
    }

    if (name === 'cep') {
      value = value.replace(/\D/g, '')
                   .replace(/^(\d{5})(\d)/, '$1-$2')
                   .slice(0, 9);
    }

    if (name === 'document') {
      value = value.replace(/\D/g, '');
      
      if (value.length <= 11) {
        value = value.replace(/(\d{3})(\d)/, '$1.$2')
                     .replace(/(\d{3})(\d)/, '$1.$2')
                     .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      } else {
        value = value.replace(/^(\d{2})(\d)/, '$1.$2')
                     .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
                     .replace(/\.(\d{3})(\d)/, '.$1/$2')
                     .replace(/(\d{4})(\d)/, '$1-$2')
                     .slice(0, 18);
      }
    }

    if (name === 'uf') {
      value = value.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 2);
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  };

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

    const neighborhoodPart = formData.neighborhood ? ` - ${formData.neighborhood}` : '';
    const fullAddress = `${formData.street}, ${formData.number}${neighborhoodPart}, ${formData.city}/${formData.uf} - CEP: ${formData.cep}`;
    
    const addressWithDoc = formData.document 
      ? `${fullAddress} (Doc: ${formData.document})` 
      : fullAddress;

    const orderData = {
      items: cartItems.map(item => ({
        productId: item.id,
        quantity: item.quantity
      })),
      address: addressWithDoc
    };

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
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
        navigate('/orders');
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

  const inputClass = "w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="min-h-screen bg-gray-50 text-left">
      <ClientNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Finalizar compra</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Formulário de entrega */}
          <div className="w-full lg:w-2/3">
            <form onSubmit={handleConfirmOrder} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
              
              {/* Seção de identificação */}
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <FileText className="text-blue-600" />
                Identificação
              </h2>
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-1">CPF ou CNPJ (opcional)</label>
                <input 
                  type="text" 
                  name="document" 
                  value={formData.document}
                  onChange={handleInputChange}
                  placeholder="000.000.000-00 ou 00.000.000/0000-00" 
                  className={inputClass} 
                />
              </div>

              {/* Seção de endereço */}
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2 pt-6 border-t border-gray-100">
                <Truck className="text-blue-600" />
                Endereço de entrega
              </h2>

              {/* Seletor de endereços salvos */}
              {savedAddresses.length > 0 && (
                <div className="mb-6 p-5 bg-blue-50 border border-blue-100 rounded-xl">
                  <label className="block text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
                    <MapPin size={16} /> Escolher endereço salvo:
                  </label>
                  <select
                    value={selectedAddressId}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'new') handleSelectNew();
                      else {
                        const addr = savedAddresses.find(a => a.id === Number(val));
                        if (addr) handleSelectSavedAddress(addr);
                      }
                    }}
                    className="w-full border border-blue-200 rounded-lg px-4 py-2.5 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm cursor-pointer"
                  >
                    {savedAddresses.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.title} - {a.street}, {a.number} {a.neighborhood ? `- ${a.neighborhood}` : ''} {a.isDefault ? '(Padrão)' : ''}
                      </option>
                    ))}
                    <option value="new">+ Informar um novo endereço de entrega</option>
                  </select>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rua *</label>
                  <input 
                    type="text" 
                    name="street" 
                    maxLength="100"
                    required 
                    value={formData.street} 
                    onChange={handleInputChange} 
                    placeholder="Ex: Rua das Flores" 
                    className={inputClass} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Número *</label>
                  <input 
                    type="text" 
                    name="number" 
                    maxLength="10"
                    required 
                    value={formData.number} 
                    onChange={handleInputChange} 
                    placeholder="Ex: 123" 
                    className={inputClass} 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bairro *</label>
                  <input 
                    type="text" 
                    name="neighborhood" 
                    maxLength="50"
                    required 
                    value={formData.neighborhood} 
                    onChange={handleInputChange} 
                    placeholder="Ex: Centro" 
                    className={inputClass} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cidade *</label>
                  <input 
                    type="text" 
                    name="city" 
                    maxLength="50"
                    required 
                    value={formData.city} 
                    onChange={handleInputChange} 
                    placeholder="Ex: São Paulo" 
                    className={inputClass} 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estado (UF) *</label>
                  <input 
                    type="text" 
                    name="uf" 
                    required 
                    value={formData.uf} 
                    onChange={handleInputChange} 
                    placeholder="Ex: SP" 
                    className={inputClass} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CEP *</label>
                  <input 
                    type="text" 
                    name="cep" 
                    required 
                    value={formData.cep} 
                    onChange={handleInputChange} 
                    placeholder="00000-000" 
                    className={inputClass} 
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isProcessing}
                className="mt-8 w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl shadow-md transition-colors flex justify-center items-center gap-2 disabled:opacity-70"
              >
                {isProcessing ? 'Processando pedido...' : <><CheckCircle /> Confirmar pedido</>}
              </button>
            </form>
          </div>

          {/* Resumo fixo */}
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