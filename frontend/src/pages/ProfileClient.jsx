import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import ClientNavbar from '../components/ClientNavbar';
import { User, MapPin, Save, ShoppingBag, Edit2, Camera, Plus, Star, Trash2, Pencil } from 'lucide-react';

const formatPhone = (value) => {
  if (!value) return '';
  let v = value.replace(/\D/g, '');
  if (v.length > 11) v = v.slice(0, 11);
  if (v.length > 10) return v.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
  else if (v.length > 6) return v.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
  else if (v.length > 2) return v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
  else return v;
};

const formatCEP = (value) => {
  if (!value) return '';
  let v = value.replace(/\D/g, '');
  if (v.length > 5) v = v.replace(/^(\d{5})(\d)/, '$1-$2');
  return v.slice(0, 9);
};

const formatUF = (value) => {
  if (!value) return '';
  return value.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 2);
};

export default function ProfileClient() {
  const { user } = useContext(AuthContext);
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [loadingPage, setLoadingPage] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null); 
  
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [profileData, setProfileData] = useState({ name: user?.name || '', phone: '' });
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);

  const [newAddress, setNewAddress] = useState({
    title: '', street: '', number: '', neighborhood: '', city: '', state: '', zipCode: '', isDefault: false
  });

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const profileRes = await fetch('http://localhost:3000/api/users/profile', { headers });
        if (profileRes.ok) {
          const data = await profileRes.json();
          setProfileData({ name: data.name || user?.name || '', phone: formatPhone(data.phone || '') });
          setAvatarUrl(data.avatarUrl);
          setAddresses(data.addresses || []);
        }

        const ordersRes = await fetch('http://localhost:3000/api/orders/my-orders', { headers });
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setOrders(ordersData || []);
        }
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoadingPage(false);
      }
    };
    if (user) fetchAllData();
  }, [user]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
      setIsEditing(true);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage(''); setErrorMessage('');

    const phoneDigits = profileData.phone.replace(/\D/g, '');
    if (phoneDigits.length > 0 && phoneDigits.length < 10) {
      setErrorMessage('Por favor, insira um telefone válido com o DDD');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const formData = new FormData();
      formData.append('name', profileData.name);
      formData.append('phone', profileData.phone);
      if (avatarFile) formData.append('avatar', avatarFile);

      const response = await fetch('http://localhost:3000/api/users/profile', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setAvatarUrl(updatedUser.avatarUrl);
        setSuccessMessage('Perfil atualizado com sucesso!');
        setIsEditing(false);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setErrorMessage('Erro ao atualizar o perfil. Tente novamente!');
      }
    } catch (error) {
      setErrorMessage('Erro de conexão ao servidor. Tente novamente mais tarde!');
    } finally {
      setLoading(false);
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    
    if (newAddress.zipCode.length < 9) {
      setErrorMessage('Por favor, insira um CEP válido');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const url = editingAddressId 
        ? `http://localhost:3000/api/users/address/${editingAddressId}` 
        : 'http://localhost:3000/api/users/address';
      const method = editingAddressId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newAddress)
      });

      if (response.ok) {
        const savedAddress = await response.json();
        
        if (savedAddress.isDefault) {
          setAddresses(prev => [savedAddress, ...prev.map(addr => addr.id === savedAddress.id ? addr : { ...addr, isDefault: false }).filter(addr => addr.id !== savedAddress.id)]);
        } else {
          setAddresses(prev => editingAddressId 
            ? prev.map(addr => addr.id === savedAddress.id ? savedAddress : addr) 
            : [...prev, savedAddress]
          );
        }
        
        cancelAddressEdit();
        setSuccessMessage(editingAddressId ? 'Endereço atualizado!' : 'Endereço adicionado!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setErrorMessage('Erro ao salvar o endereço. Tente novamente!');
      }
    } catch (error) {
      setErrorMessage('Erro de conexão. Tente novamente mais tarde!');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (addr) => {
    setNewAddress({
      title: addr.title || '',
      street: addr.street || '',
      number: addr.number || '',
      neighborhood: addr.neighborhood || '',
      city: addr.city || '',
      state: addr.state || '',
      zipCode: addr.zipCode || '',
      isDefault: addr.isDefault
    });
    setEditingAddressId(addr.id);
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este endereço?')) return;
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/api/users/address/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setAddresses(prev => prev.filter(addr => addr.id !== id));
        setSuccessMessage('Endereço excluído com sucesso!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setErrorMessage('Erro ao excluir endereço. Tente novamente!');
      }
    } catch (error) {
      setErrorMessage('Erro de conexão ao servidor. Tente novamente mais tarde!');
    }
  };

  const cancelAddressEdit = () => {
    setShowAddressForm(false);
    setEditingAddressId(null);
    setNewAddress({ title: '', street: '', number: '', city: '', state: '', zipCode: '', isDefault: false });
  };

  if (loadingPage) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><p className="text-gray-500">Carregando perfil...</p></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ClientNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="relative w-32 h-32 mx-auto mb-4 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div className="w-full h-full bg-gray-100 rounded-full border-4 border-white shadow-md overflow-hidden flex items-center justify-center">
                {(avatarPreview || avatarUrl) ? (
                  <img src={avatarPreview || `http://localhost:3000${avatarUrl}`} alt="Perfil" className="w-full h-full object-cover" />
                ) : (
                  <User size={48} className="text-gray-400" />
                )}
              </div>
              <div className="absolute inset-0 bg-black bg-opacity-40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="text-white" size={24} />
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">{profileData.name || 'Usuário'}</h2>
            <p className="text-sm text-gray-500 mb-6">{user?.email}</p>
            <div className="border-t border-gray-100 pt-4 flex justify-between items-center text-sm text-gray-600">
              <span className="flex items-center gap-2"><ShoppingBag size={16} /> Pedidos</span>
              <span className="font-bold text-gray-900">{orders.length}</span>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-8">
            {successMessage && <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm font-medium">{successMessage}</div>}
            {errorMessage && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">{errorMessage}</div>}

            {/* SEÇÃO 1: Dados pessoais */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 lg:p-8">
              <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <User size={20} className="text-blue-600" /> Dados pessoais
                </h3>
                {!isEditing && (
                  <button onClick={() => setIsEditing(true)} className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 transition">
                    <Edit2 size={16} /> Editar
                  </button>
                )}
              </div>
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                    <input type="text" disabled={!isEditing} maxLength="60" value={profileData.name} onChange={(e) => setProfileData({...profileData, name: e.target.value})} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Contato</label>
                    <input type="text" disabled={!isEditing} value={profileData.phone} onChange={(e) => setProfileData({...profileData, phone: formatPhone(e.target.value)})} placeholder="(00) 00000-0000" className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50" />
                  </div>
                </div>
                {isEditing && (
                  <div className="flex gap-4 pt-4 border-t border-gray-100">
                    <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 disabled:opacity-50">
                      <Save size={18} /> Salvar alterações
                    </button>
                    <button type="button" onClick={() => { setIsEditing(false); setAvatarPreview(null); }} className="border border-gray-300 hover:bg-gray-100 text-gray-700 font-semibold py-2.5 px-6 rounded-xl">
                      Cancelar
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* SEÇÃO 2: Endereços */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 lg:p-8">
              <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <MapPin size={20} className="text-blue-600" /> Endereços
                </h3>
                {!showAddressForm && (
                  <button onClick={() => setShowAddressForm(true)} className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 transition">
                    <Plus size={16} /> Adicionar
                  </button>
                )}
              </div>

              {!showAddressForm && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.length === 0 ? (
                    <p className="text-gray-500 text-sm col-span-full py-4 text-center">Nenhum endereço salvo</p>
                  ) : (
                    addresses.map(addr => (
                      <div key={addr.id} className={`p-4 border rounded-xl relative group transition-colors ${addr.isDefault ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-200'}`}>
                        {addr.isDefault && <Star size={16} className="absolute top-4 right-4 text-blue-500 fill-current" />}
                        
                        <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEditClick(addr)} className="p-2 bg-white border border-gray-200 text-gray-600 hover:text-blue-600 hover:border-blue-300 rounded-lg shadow-sm transition-colors" title="Editar">
                            <Pencil size={14} />
                          </button>
                          <button onClick={() => handleDeleteAddress(addr.id)} className="p-2 bg-white border border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-300 rounded-lg shadow-sm transition-colors" title="Excluir">
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <h4 className="font-bold text-gray-900 mb-1 pr-8">{addr.title}</h4>
                        <p className="text-sm text-gray-600">{addr.street}, {addr.number} {addr.neighborhood ? `- ${addr.neighborhood}` : ''}</p>
                        <p className="text-sm text-gray-600">{addr.city} - {addr.state}</p>
                        <p className="text-sm text-gray-600">CEP: {addr.zipCode}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Formulário endereço */}
              {showAddressForm && (
                <form onSubmit={handleAddressSubmit} className="space-y-6 bg-gray-50 p-6 rounded-xl border border-gray-200 mt-4">
                  
                  {/* Linha 1: Título */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Título (ex: Casa, Trabalho)</label>
                    <input 
                      type="text" 
                      maxLength="30"
                      value={newAddress.title} 
                      onChange={e => setNewAddress({...newAddress, title: e.target.value})} 
                      className="w-full border border-gray-300 bg-white rounded-xl px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 transition" 
                      required 
                    />
                  </div>

                  {/* Linha 2: rua e número */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Rua/Logradouro</label>
                      <input 
                        type="text" 
                        maxLength="100"
                        value={newAddress.street} 
                        onChange={e => setNewAddress({...newAddress, street: e.target.value})} 
                        className="w-full border border-gray-300 bg-white rounded-xl px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 transition" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
                      <input 
                        type="text" 
                        maxLength="10"
                        value={newAddress.number} 
                        onChange={e => setNewAddress({...newAddress, number: e.target.value.replace(/\D/g, '')})} 
                        className="w-full border border-gray-300 bg-white rounded-xl px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 transition" 
                        required 
                      />
                    </div>
                  </div>

                  {/* Linha 3: bairro e cidade */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
                      <input 
                        type="text" 
                        maxLength="50"
                        value={newAddress.neighborhood} 
                        onChange={e => setNewAddress({...newAddress, neighborhood: e.target.value})} 
                        className="w-full border border-gray-300 bg-white rounded-xl px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 transition" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                      <input 
                        type="text" 
                        maxLength="50"
                        value={newAddress.city} 
                        onChange={e => setNewAddress({...newAddress, city: e.target.value.replace(/[0-9]/g, '')})} 
                        className="w-full border border-gray-300 bg-white rounded-xl px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 transition" 
                        required 
                      />
                    </div>
                  </div>

                  {/* Linha 4: estado e CEP */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Estado (UF)</label>
                      <input 
                        type="text" 
                        value={newAddress.state} 
                        onChange={e => setNewAddress({...newAddress, state: formatUF(e.target.value)})} 
                        placeholder="Ex: SP"
                        className="w-full border border-gray-300 bg-white rounded-xl px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 transition" 
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                      <input 
                        type="text" 
                        value={newAddress.zipCode} 
                        onChange={e => setNewAddress({...newAddress, zipCode: formatCEP(e.target.value)})} 
                        placeholder="00000-000"
                        className="w-full border border-gray-300 bg-white rounded-xl px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 transition" 
                        required 
                      />
                    </div>
                  </div>

                  {/* Linha 5: Checkbox isolado */}
                  <div className="pt-2">
                    <label className="inline-flex items-center gap-3 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={newAddress.isDefault} 
                        onChange={e => setNewAddress({...newAddress, isDefault: e.target.checked})} 
                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500" 
                      />
                      <span className="text-sm font-semibold text-gray-700">Definir como endereço padrão</span>
                    </label>
                  </div>

                  {/* Botões */}
                  <div className="flex gap-4 pt-4 border-t border-gray-200 mt-2">
                    <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-md transition disabled:bg-gray-400">
                      {editingAddressId ? 'Atualizar endereço' : 'Salvar endereço'}
                    </button>
                    <button type="button" onClick={cancelAddressEdit} className="border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 font-semibold py-2.5 px-6 rounded-xl transition">
                      Cancelar
                    </button>
                  </div>
                </form>
              )}

              </div>

            {/* SEÇÃO 3: Pedidos */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 lg:p-8">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
                <ShoppingBag size={20} className="text-blue-600" /> Histórico de pedidos
              </h3>
              {orders.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-6">Você ainda não realizou compras no Marketplace</p>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => (
                    <div key={order.id} className="border border-gray-100 rounded-xl p-5 bg-gray-50 sm:flex justify-between items-center gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-gray-900">Pedido #{order.id}</span>
                          <span className="inline-block bg-green-100 text-green-800 text-xs px-2.5 py-0.5 rounded-full font-semibold">{order.status || 'Processando'}</span>
                        </div>
                        <p className="text-xs text-gray-500">Realizado em {new Date(order.createdAt).toLocaleDateString('pt-BR')}</p>
                        {order.items && order.items.length > 0 && (
                          <p className="text-sm text-gray-600 pt-1">{order.items.map(item => `${item.quantity}x ${item.product?.name || 'Produto'}`).join(', ')}</p>
                        )}
                      </div>
                      <div className="text-left sm:text-right mt-3 sm:mt-0">
                        <span className="text-xs text-gray-400 block">Total</span>
                        <span className="font-extrabold text-gray-900 text-lg">R$ {Number(order.total).toFixed(2).replace('.', ',')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}