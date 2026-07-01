import React, { useState, useEffect } from 'react';
import { Eye, Search, Package, X } from 'lucide-react';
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
      toast.error('Erro ao carregar pedidos');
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
    <div className="pt-6 text-left">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
        <p className="text-gray-500">Acompanhe e gerencie as vendas da sua loja</p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-6">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <h3 className="text-lg font-semibold text-gray-800">Histórico de pedidos</h3>
          
          <div className="flex gap-4 items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar..." 
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select 
              className="pl-4 pr-8 py-2 border border-gray-300 rounded-lg outline-none cursor-pointer"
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
        
        {loading ? (
          <div className="text-center py-12 text-gray-500">Carregando...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Package size={48} className="mx-auto mb-4 text-gray-300" />
            <p>Nenhum pedido encontrado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="py-3 px-4 font-semibold text-gray-600">ID</th>
                  <th className="py-3 px-4 font-semibold text-gray-600">CLIENTE</th>
                  <th className="py-3 px-4 font-semibold text-gray-600">DATA</th>
                  <th className="py-3 px-4 font-semibold text-gray-600 text-right">TOTAL</th>
                  <th className="py-3 px-4 font-semibold text-gray-600">STATUS</th>
                  <th className="py-3 px-4 font-semibold text-gray-600 text-center">AÇÕES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-4 px-4 font-bold text-gray-700">#{order.id}</td>
                    <td className="py-4 px-4 font-medium text-gray-900">{order.customerName}</td>
                    <td className="py-4 px-4 text-gray-600">{new Date(order.createdAt).toLocaleDateString('pt-BR')}</td>
                    <td className="py-4 px-4 text-right font-semibold text-gray-700">{order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        order.status === 'PAID' ? 'bg-green-100 text-green-700' :
                        order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {order.status === 'PENDING' ? 'Pendente' : order.status === 'PAID' ? 'Pago' : order.status === 'SHIPPED' ? 'Enviado' : 'Cancelado'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2 justify-center">
                        <select className="border border-gray-300 rounded px-2 py-1 text-sm outline-none" value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)}>
                          <option value="PENDING">Pendente</option>
                          <option value="PAID">Pago</option>
                          <option value="SHIPPED">Enviado</option>
                          <option value="CANCELED">Cancelado</option>
                        </select>
                        <button onClick={() => { setSelectedOrder(order); setIsModalOpen(true); }} className="p-2 hover:bg-gray-100 rounded-lg text-blue-600"><Eye size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Pedido #{selectedOrder.id}</h3>
              <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
            </div>
            <div className="space-y-4">
              <p><strong>Cliente:</strong> {selectedOrder.customerName}</p>
              <div className="border-t pt-4">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="flex justify-between py-1">
                    <span>{item.quantity}x {item.name}</span>
                    <span>{(item.price * item.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 font-bold text-lg text-right">
                Total: {selectedOrder.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MerchantOrders;