import React, { useState, useEffect } from 'react';
import { Eye, Search, Package, X, MapPin, User, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';

const MerchantOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/merchant/orders');
      setOrders(response.data?.orders || []);
    } catch (error) {
      toast.error('Erro ao carregar pedidos. Tente novamente mais tarde!');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/merchant/orders/${orderId}/status`, { status: newStatus });
      toast.success('Status atualizado!');
      fetchOrders();
    } catch (error) {
      toast.error('Erro ao atualizar status. Tente novamente mais tarde!');
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toString().includes(searchTerm) || 
                          order.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="pt-4 pb-12 text-left space-y-8 max-w-7xl mx-auto">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Pedidos</h1>
        <p className="text-gray-500 mt-1">Acompanhe e gerencie as vendas da sua loja</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        {/* Barra de Filtros e Busca */}
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="text-lg font-bold text-gray-900">Histórico de pedidos</h3>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar pedido ou cliente" 
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select 
              className="px-4 py-2.5 border border-gray-300 rounded-xl outline-none cursor-pointer text-sm focus:ring-2 focus:ring-blue-500 transition-shadow bg-white"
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
        </div>
        
        {/* Tabela ou Empty State */}
        {loading ? (
          <div className="text-center py-16 text-gray-500 flex items-center justify-center bg-gray-50/50">
             <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
             </svg>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-16 text-center text-gray-500 flex flex-col items-center justify-center bg-gray-50/50">
            <Package size={56} className="mb-4 text-gray-300" />
            <p className="text-lg font-medium text-gray-600">Nenhum pedido encontrado</p>
            <p className="text-sm text-gray-400 mt-1">Nenhuma venda corresponde aos filtros selecionados</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4 pl-6">ID</th>
                  <th className="p-4">CLIENTE</th>
                  <th className="p-4">DATA</th>
                  <th className="p-4 text-right">TOTAL</th>
                  <th className="p-4 text-center">STATUS</th>
                  <th className="p-4 text-center pr-6">AÇÕES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="p-4 pl-6 font-bold text-gray-700">#{order.id}</td>
                    <td className="p-4 font-bold text-gray-900">{order.customerName}</td>
                    <td className="p-4 text-gray-600">{new Date(order.createdAt).toLocaleDateString('pt-BR')}</td>
                    <td className="p-4 text-right font-bold text-gray-900">{order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        order.status === 'PENDING' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                        order.status === 'PAID' ? 'bg-green-50 text-green-700 border-green-200' :
                        order.status === 'SHIPPED' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}>
                        {order.status === 'PENDING' ? 'Pendente' : order.status === 'PAID' ? 'Pago' : order.status === 'SHIPPED' ? 'Enviado' : 'Cancelado'}
                      </span>
                    </td>
                    <td className="p-4 pr-6">
                      <div className="flex gap-2 justify-center items-center">
                        <select 
                          className="bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-medium outline-none cursor-pointer hover:border-gray-300 transition-colors" 
                          value={order.status} 
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        >
                          <option value="PENDING">Pendente</option>
                          <option value="PAID">Pago</option>
                          <option value="SHIPPED">Enviado</option>
                          <option value="CANCELED">Cancelado</option>
                        </select>
                        <button 
                          onClick={() => { setSelectedOrder(order); setIsModalOpen(true); }} 
                          className="p-1.5 bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 shadow-sm rounded-lg text-blue-600 transition-all"
                          title="Ver detalhes"
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DE DETALHES DO PEDIDO */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 relative animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
              <h3 className="text-2xl font-extrabold text-gray-900">Pedido #{selectedOrder.id}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-6">
              
              {/* Informações do Cliente e Endereço */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Box do Cliente */}
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-500 mb-2 flex items-center gap-2">
                    <User size={16} /> Cliente
                  </p>
                  <p className="font-bold text-gray-900">{selectedOrder.customerName}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.customerEmail}</p>
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-200 text-xs text-gray-500">
                    <Calendar size={14} /> 
                    {new Date(selectedOrder.createdAt).toLocaleString('pt-BR')}
                  </div>
                </div>

                {/* Box do Endereço */}
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <p className="text-sm text-blue-800 font-semibold mb-2 flex items-center gap-2">
                    <MapPin size={16} /> Endereço de entrega
                  </p>
                  <p className="text-sm text-gray-800 leading-relaxed">
                    {selectedOrder.address || 'Endereço não informado'}
                  </p>
                </div>

              </div>

              {/* Itens do Pedido */}
              <div>
                <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Itens do pedido</h4>
                <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                  <div className="divide-y divide-gray-100">
                    {selectedOrder.items.map((item, i) => (
                      <div key={i} className="flex justify-between items-center p-4 bg-white hover:bg-gray-50 transition-colors">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-900">{item.name || item.product?.name || 'Produto'}</span>
                          <span className="text-sm text-gray-500 mt-0.5">Qtd: {item.quantity} un.</span>
                        </div>
                        <span className="font-bold text-gray-700">
                          {Number(item.price * item.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="bg-gray-50 p-5 flex justify-between items-center border-t border-gray-200">
                    <span className="font-bold text-gray-700 uppercase tracking-wider text-sm">Total do Pedido</span>
                    <span className="text-2xl font-extrabold text-blue-600">
                      {Number(selectedOrder.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MerchantOrders;