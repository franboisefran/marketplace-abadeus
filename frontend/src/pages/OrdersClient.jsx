import React, { useState, useEffect } from 'react';
import ClientNavbar from '../components/ClientNavbar';
import { Package, Calendar } from 'lucide-react';
import api from '../services/api';
import { getImageUrl } from '../utils/formatters';

export default function OrdersClient() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const getStatusText = (status) => {
    switch (status) {
      case 'PENDING': return 'Pendente';
      case 'PAID': return 'Pago';
      case 'SHIPPED': return 'Enviado';
      case 'DELIVERED': return 'Entregue';
      case 'CANCELED': return 'Cancelado';
      default: return status || 'Processando';
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'PAID': return 'bg-green-100 text-green-800';
      case 'SHIPPED': return 'bg-blue-100 text-blue-800';
      case 'DELIVERED': return 'bg-emerald-100 text-emerald-800';
      case 'CANCELED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/orders/my-orders');
        setOrders(response.data || []);
      } catch (err) {
        console.error('Erro ao buscar histórico:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrders();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-left">
      <ClientNavbar />
      
      <div className="max-w-5xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Meus pedidos</h1>
        
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center flex flex-col items-center">
            <Package size={48} className="text-gray-300 mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">Nenhum pedido encontrado</h2>
            <p className="text-gray-500">Você ainda não realizou nenhuma compra no Marketplace</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gray-50/50 p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">Pedido #{order.id}</span>
                    <div className="flex items-center gap-2 mt-1 text-gray-700 font-medium">
                      <Calendar size={16} className="text-gray-400" />
                      {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${getStatusStyle(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Total</p>
                      <p className="font-extrabold text-blue-600">R$ {Number(order.total).toFixed(2).replace('.', ',')}</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 divide-y divide-gray-100">
                  {order.items?.map(item => (
                    <div key={item.id} className="py-4 flex items-center gap-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.product?.imageUrl ? (
                          <img src={getImageUrl(item.product.imageUrl)} alt={item.product.name} className="w-full h-full object-cover" />
                        ) : (
                          <Package className="w-full h-full p-4 text-gray-300" />
                        )}
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-gray-900">{item.product?.name || 'Produto indisponível'}</h4>
                        <p className="text-sm text-gray-500">Quantidade: {item.quantity}</p>
                      </div>
                      <div className="font-bold text-gray-700">
                        R$ {Number(item.price).toFixed(2).replace('.', ',')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}