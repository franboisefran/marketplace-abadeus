import React, { useState, useEffect } from 'react';
import { Search, Package, X, User, MapPin, Calendar, Store } from 'lucide-react';
import api from '../services/api';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);

  // Modal state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/admin/orders');
      setOrders(response.data.orders);
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openOrderDetails = async (orderId) => {
    try {
      setIsModalOpen(true);
      setIsLoadingDetails(true);
      const response = await api.get(`/admin/orders/${orderId}`);
      setSelectedOrder(response.data.order);
    } catch (error) {
      console.error('Erro ao buscar detalhes do pedido:', error);
      setIsModalOpen(false);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
      PAID: 'bg-green-50 text-green-700 border-green-200',
      SHIPPED: 'bg-blue-50 text-blue-700 border-blue-200',
      CANCELED: 'bg-gray-50 text-gray-700 border-gray-200',
    };
    const labels = {
      PENDING: 'Pendente',
      PAID: 'Pago',
      SHIPPED: 'Enviado',
      CANCELED: 'Cancelado',
    };
    return (
      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status] || styles.CANCELED}`}>
        {labels[status] || status}
      </span>
    );
  };

  const filteredOrders = orders.filter(order => {
    const s = search.toLowerCase();
    const matchesSearch = order.id.toString().includes(s) || 
                          (order.user?.name && order.user.name.toLowerCase().includes(s));
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
        <p className="text-gray-500 mt-1">Acompanhe todos os pedidos da plataforma.</p>
      </div>

      {/* Tabela e Filtros */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col">
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por ID ou cliente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            />
          </div>
          <select 
            className="w-full sm:w-auto px-4 py-2.5 border border-gray-300 rounded-xl outline-none cursor-pointer text-sm focus:ring-2 focus:ring-blue-500 transition-shadow bg-white"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Todos os status</option>
            <option value="PENDING">Pendentes</option>
            <option value="PAID">Pagos</option>
            <option value="SHIPPED">Enviados</option>
            <option value="CANCELED">Cancelados</option>
          </select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64 bg-gray-50/50">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Cliente</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Data</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Total</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      {search || statusFilter !== 'ALL' ? 'Nenhum pedido encontrado.' : 'Nenhum pedido registrado ainda.'}
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr 
                      key={order.id}
                      onClick={() => openOrderDetails(order.id)}
                      className="hover:bg-blue-50/50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 font-bold text-gray-700">#{order.id}</td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">{order.user?.name || 'Usuário Desconhecido'}</div>
                        <div className="text-xs text-gray-500">{order.user?.email}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-gray-900">
                        {Number(order.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {getStatusBadge(order.status)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-4 border-t border-gray-100 text-sm text-gray-500 bg-gray-50 rounded-b-2xl">
          {filteredOrders.length} pedido(s) encontrado(s)
        </div>
      </div>

      {/* Modal de Detalhes do Pedido */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in duration-200">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-white">
              <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                <Package className="text-blue-600" />
                Pedido #{selectedOrder?.id}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-6 bg-gray-50/30 flex-1">
              {isLoadingDetails || !selectedOrder ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                      <Calendar size={16} />
                      Feito em: {new Date(selectedOrder.createdAt).toLocaleString('pt-BR')}
                    </div>
                    <div>
                      {getStatusBadge(selectedOrder.status)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Cliente Info */}
                    <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
                      <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2 border-b border-gray-100 pb-2">
                        <User size={16} className="text-blue-600" />
                        Comprador
                      </h4>
                      <p className="font-bold text-gray-900">{selectedOrder.user?.name}</p>
                      <p className="text-sm text-gray-600 mt-1">{selectedOrder.user?.email}</p>
                      {selectedOrder.user?.phone && (
                        <p className="text-sm text-gray-600">{selectedOrder.user.phone}</p>
                      )}
                    </div>

                    {/* Endereço Info */}
                    <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
                      <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2 border-b border-gray-100 pb-2">
                        <MapPin size={16} className="text-blue-600" />
                        Endereço de Entrega
                      </h4>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {selectedOrder.address || 'Nenhum endereço de entrega registrado para este pedido.'}
                      </p>
                    </div>
                  </div>

                  {/* Itens do Pedido */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3 px-1">
                      Itens do Pedido
                    </h4>
                    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                      <div className="divide-y divide-gray-100">
                        {selectedOrder.items?.map(item => (
                          <div key={item.id} className="p-4 flex gap-4 justify-between items-start hover:bg-gray-50 transition-colors">
                            <div className="flex gap-3 items-start flex-1">
                              <div className="h-12 w-12 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
                                {item.product?.imageUrl ? (
                                  <img src={`http://localhost:3000${item.product.imageUrl}`} alt={item.product.name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-400"><Package size={16} /></div>
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-gray-900">{item.product?.name || 'Produto indisponível'}</p>
                                <div className="flex items-center gap-1.5 mt-1 text-xs font-medium text-gray-500">
                                  <Store size={12} />
                                  {item.product?.merchant?.store?.name || item.product?.merchant?.name || 'Loja não identificada'}
                                </div>
                                <p className="text-sm text-gray-500 mt-1">
                                  {item.quantity}x de {Number(item.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </p>
                              </div>
                            </div>
                            <div className="font-bold text-gray-900 shrink-0">
                              {Number(item.quantity * item.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="bg-gray-50 p-4 flex justify-between items-center border-t border-gray-200">
                        <span className="font-bold text-gray-600 uppercase tracking-wider text-sm">Total do Pedido</span>
                        <span className="text-2xl font-extrabold text-blue-600">
                          {Number(selectedOrder.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </span>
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

export default AdminOrders;
