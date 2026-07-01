import React, { useState, useEffect } from 'react';
import { Package, Eye, Search, Filter, Clock, CheckCircle, Truck, XCircle, X } from 'lucide-react';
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
      console.error('Erro ao buscar pedidos:', error);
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
      toast.error('Erro ao atualizar status.');
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toString().includes(searchTerm) || 
                          order.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const base = "px-2 py-1 rounded-full text-xs font-medium flex items-center w-fit";
    switch (status) {
      case 'PENDING': return <span className={`${base} bg-yellow-100 text-yellow-800`}><Clock size={12} className="mr-1"/> Pendente</span>;
      case 'PAID': return <span className={`${base} bg-green-100 text-green-800`}><CheckCircle size={12} className="mr-1"/> Pago</span>;
      case 'SHIPPED': return <span className={`${base} bg-blue-100 text-blue-800`}><Truck size={12} className="mr-1"/> Enviado</span>;
      case 'CANCELED': return <span className={`${base} bg-red-100 text-red-800`}><XCircle size={12} className="mr-1"/> Cancelado</span>;
      default: return <span className={base}>{status}</span>;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
        <p className="text-gray-500">Acompanhe e gerencie as vendas da sua loja</p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Buscar por ID ou Cliente..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="px-4 py-2 border border-gray-300 rounded-lg outline-none"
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

        {loading ? (
          <div className="text-center py-12 text-gray-500">Carregando...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-lg text-gray-500">
            <Package size={48} className="mx-auto mb-2 text-gray-300" />
            <p>Nenhum pedido encontrado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500 text-sm">
                  <th className="p-4">ID</th>
                  <th className="p-4">CLIENTE</th>
                  <th className="p-4">DATA</th>
                  <th className="p-4 text-right">TOTAL</th>
                  <th className="p-4 text-center">STATUS</th>
                  <th className="p-4 text-center">AÇÕES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold text-gray-700">#{order.id}</td>
                    <td className="p-4 font-medium">{order.customerName}</td>
                    <td className="p-4 text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 text-right font-semibold">{order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td className="p-4 flex justify-center">{getStatusBadge(order.status)}</td>
                    <td className="p-4 flex justify-center gap-2">
                      <select className="text-xs border rounded p-1" value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)}>
                        <option value="PENDING">Pendente</option>
                        <option value="PAID">Pago</option>
                        <option value="SHIPPED">Enviado</option>
                        <option value="CANCELED">Cancelado</option>
                      </select>
                      <button onClick={() => { setSelectedOrder(order); setIsModalOpen(true); }} className="text-gray-500 hover:text-blue-600"><Eye size={18} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between mb-4">
              <h2 className="text-lg font-bold">Pedido #{selectedOrder.id}</h2>
              <button onClick={() => setIsModalOpen(false)}><X size={20}/></button>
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