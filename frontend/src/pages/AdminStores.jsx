import React, { useState, useEffect } from 'react';
import { Search, Store, X, User, MapPin, Phone, AtSign, Clock, ShoppingBag, Package } from 'lucide-react';
import api from '../services/api';

const AdminStores = () => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal state
  const [selectedStore, setSelectedStore] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/admin/stores');
      setStores(response.data.stores);
    } catch (error) {
      console.error('Erro ao buscar lojas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openStoreDetails = async (storeId) => {
    try {
      setIsModalOpen(true);
      setIsLoadingDetails(true);
      const response = await api.get(`/admin/stores/${storeId}`);
      setSelectedStore(response.data.store);
    } catch (error) {
      console.error('Erro ao buscar detalhes da loja:', error);
      setIsModalOpen(false);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const filteredStores = stores.filter(store => {
    const s = search.toLowerCase();
    return (
      (store.name && store.name.toLowerCase().includes(s)) ||
      (store.category && store.category.toLowerCase().includes(s)) ||
      (store.merchant?.name && store.merchant.name.toLowerCase().includes(s))
    );
  });

  const getOrderStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-50 text-yellow-700',
      PAID: 'bg-green-50 text-green-700',
      SHIPPED: 'bg-blue-50 text-blue-700',
      CANCELED: 'bg-gray-50 text-gray-700',
    };
    const labels = {
      PENDING: 'Pendente',
      PAID: 'Pago',
      SHIPPED: 'Enviado',
      CANCELED: 'Cancelado',
    };
    return (
      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${styles[status] || styles.CANCELED}`}>
        {labels[status] || status}
      </span>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Lojas</h1>
        <p className="text-gray-500 mt-1">Visualize todas as lojas cadastradas na plataforma.</p>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col">
        <div className="p-5 border-b border-gray-100">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome, categoria ou lojista..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64 bg-gray-50/50">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Nome</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Categoria</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Lojista</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Telefone</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Cadastro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredStores.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      {search ? 'Nenhuma loja encontrada.' : 'Nenhuma loja cadastrada ainda.'}
                    </td>
                  </tr>
                ) : (
                  filteredStores.map((store) => (
                    <tr 
                      key={store.id}
                      onClick={() => openStoreDetails(store.id)}
                      className="hover:bg-orange-50/50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-sm font-bold shadow-sm overflow-hidden shrink-0">
                            {store.logoUrl ? (
                              <img src={`http://localhost:3000${store.logoUrl}`} alt={store.name} className="w-full h-full object-cover" />
                            ) : (
                              store.name.charAt(0).toUpperCase()
                            )}
                          </div>
                          <span className="font-semibold text-gray-900">{store.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                          {store.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium">
                        <div className="flex items-center gap-2">
                          <User size={14} className="text-gray-400" />
                          {store.merchant?.name || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{store.phone || '-'}</td>
                      <td className="px-6 py-4 text-gray-500">
                        {new Date(store.createdAt).toLocaleDateString('pt-BR')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Rodapé */}
        <div className="p-4 border-t border-gray-100 text-sm text-gray-500 bg-gray-50 rounded-b-2xl">
          {filteredStores.length} loja(s) encontrada(s)
        </div>
      </div>

      {/* Modal de Detalhes da Loja */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in duration-200">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-white">
              <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                <Store className="text-orange-600" />
                Detalhes da Loja
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-6 bg-gray-50/30">
              {isLoadingDetails || !selectedStore ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {/* Grid Topo: Info Loja e Lojista */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Store Info */}
                    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                      <div className="flex items-start gap-4 mb-4 pb-4 border-b border-gray-50">
                        <div className="h-14 w-14 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xl font-bold shrink-0 overflow-hidden">
                          {selectedStore.logoUrl ? (
                            <img src={`http://localhost:3000${selectedStore.logoUrl}`} alt={selectedStore.name} className="w-full h-full object-cover" />
                          ) : (
                            selectedStore.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-gray-900">{selectedStore.name}</h4>
                          <span className="inline-block mt-1 px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-gray-100 text-gray-600 border border-gray-200 uppercase tracking-widest">
                            {selectedStore.category}
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-3 text-sm text-gray-600">
                        {selectedStore.description && (
                          <div 
                            className="text-gray-500 italic mb-3 prose prose-sm max-w-none"
                            dangerouslySetInnerHTML={{ __html: selectedStore.description }}
                          />
                        )}
                        <div className="flex items-center gap-2">
                          <Phone size={16} className="text-gray-400" />
                          <span className="font-medium text-gray-900">Telefone:</span> {selectedStore.phone || 'N/A'}
                        </div>
                        <div className="flex items-center gap-2">
                          <AtSign size={16} className="text-gray-400" />
                          <span className="font-medium text-gray-900">Instagram:</span> {selectedStore.instagram || 'N/A'}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-gray-400" />
                          <span className="font-medium text-gray-900">Horários:</span> {selectedStore.businessHours || 'N/A'}
                        </div>
                        <div className="flex items-start gap-2 pt-1">
                          <MapPin size={16} className="text-gray-400 mt-0.5" />
                          <span>
                            <span className="font-medium text-gray-900 block">Endereço:</span>
                            {selectedStore.address || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Merchant Info */}
                    <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100">
                      <h4 className="text-sm font-bold text-blue-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <User size={16} className="text-blue-600" />
                        Informações do Lojista
                      </h4>
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs text-blue-500 font-semibold uppercase mb-1">Nome</p>
                          <p className="font-bold text-gray-900 text-lg">{selectedStore.merchant?.name}</p>
                        </div>
                        <div>
                          <p className="text-xs text-blue-500 font-semibold uppercase mb-1">E-mail</p>
                          <p className="font-medium text-gray-700">{selectedStore.merchant?.email}</p>
                        </div>
                        <div className="pt-4 border-t border-blue-200/50">
                          <p className="text-xs text-blue-500 font-semibold uppercase mb-1">Loja criada em</p>
                          <p className="font-medium text-gray-700">
                            {new Date(selectedStore.createdAt).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Grid Baixo: Produtos e Pedidos */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Produtos da loja */}
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <ShoppingBag size={16} className="text-gray-500" />
                        Produtos Cadastrados ({selectedStore.products?.length || 0})
                      </h4>
                      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm max-h-[300px] overflow-y-auto">
                        {selectedStore.products && selectedStore.products.length > 0 ? (
                          <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100 sticky top-0">
                              <tr>
                                <th className="px-4 py-2 font-bold text-gray-500 text-xs uppercase">Produto</th>
                                <th className="px-4 py-2 font-bold text-gray-500 text-xs uppercase">Preço</th>
                                <th className="px-4 py-2 font-bold text-gray-500 text-xs uppercase text-center">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                              {selectedStore.products.map(product => (
                                <tr key={product.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
                                      {product.imageUrl ? (
                                        <img src={`http://localhost:3000${product.imageUrl}`} alt={product.name} className="w-full h-full object-cover" />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400"><ShoppingBag size={16} /></div>
                                      )}
                                    </div>
                                    <div>
                                      <p className="font-semibold text-gray-900 line-clamp-1">{product.name}</p>
                                      <p className="text-xs text-gray-500">Estoque: {product.stock}</p>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 font-medium text-gray-700">
                                    {Number(product.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                  </td>
                                  <td className="px-4 py-3 text-center">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                      product.status === 'ACTIVE' 
                                        ? 'bg-green-100 text-green-700' 
                                        : 'bg-gray-100 text-gray-600'
                                    }`}>
                                      {product.status === 'ACTIVE' ? 'ATIVO' : 'INATIVO'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <div className="p-8 text-center text-gray-400 text-sm">Nenhum produto cadastrado.</div>
                        )}
                      </div>
                    </div>

                    {/* Pedidos envolvendo produtos desta loja */}
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Package size={16} className="text-gray-500" />
                        Últimos Pedidos ({selectedStore.orders?.length || 0})
                      </h4>
                      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm max-h-[300px] overflow-y-auto">
                        {selectedStore.orders && selectedStore.orders.length > 0 ? (
                          <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100 sticky top-0">
                              <tr>
                                <th className="px-4 py-2 font-bold text-gray-500 text-xs uppercase">Pedido</th>
                                <th className="px-4 py-2 font-bold text-gray-500 text-xs uppercase">Cliente</th>
                                <th className="px-4 py-2 font-bold text-gray-500 text-xs uppercase text-right">Total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                              {selectedStore.orders.map(order => (
                                <tr key={order.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3">
                                    <p className="font-bold text-gray-900">#{order.id}</p>
                                    <p className="text-xs mt-0.5">{getOrderStatusBadge(order.status)}</p>
                                  </td>
                                  <td className="px-4 py-3">
                                    <p className="font-medium text-gray-700 truncate max-w-[120px]">{order.user?.name}</p>
                                    <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('pt-BR')}</p>
                                  </td>
                                  <td className="px-4 py-3 text-right font-bold text-blue-600">
                                    {Number(order.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <div className="p-8 text-center text-gray-400 text-sm">Nenhum pedido realizado ainda.</div>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              )}
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStores;
