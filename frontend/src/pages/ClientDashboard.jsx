import React, { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { Package, Clock, ArrowRight } from 'lucide-react';

export default function ClientDashboard() {
  const { user } = useContext(AuthContext);

  // Aqui você fará um fetch no futuro para GET /api/my-orders
  // Simulando dados do banco para você já ver o layout funcionando
  const mockOrders = [
    { id: '1045', date: '02/07/2026', total: 154.90, status: 'Processando', items: '2 itens' },
    { id: '982', date: '15/06/2026', total: 45.00, status: 'Entregue', items: '1 item' },
  ];

  return (
    <div className="p-8 w-full max-w-6xl mx-auto">
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Olá, {user?.name || 'Cliente'}!</h1>
        <p className="text-gray-500 mt-1">Acompanhe seus pedidos e gerencie sua conta.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center gap-2">
          <Package className="text-blue-600" />
          <h2 className="text-xl font-bold text-gray-800">Meus Pedidos Recentes</h2>
        </div>

        {mockOrders.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            Você ainda não fez nenhuma compra.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                  <th className="p-4 font-medium">Pedido</th>
                  <th className="p-4 font-medium">Data</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Total</th>
                  <th className="p-4 font-medium text-center">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {mockOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition">
                    <td className="p-4 font-medium text-gray-900">#{order.id}</td>
                    <td className="p-4 text-gray-600">{order.date}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold
                        ${order.status === 'Entregue' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                        {order.status === 'Processando' && <Clock size={12} />}
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-gray-900">R$ {order.total.toFixed(2).replace('.', ',')}</td>
                    <td className="p-4 text-center">
                      <button className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center justify-center gap-1 w-full">
                        Detalhes <ArrowRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}