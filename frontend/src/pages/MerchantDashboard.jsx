import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { ShoppingCart, Package, Star, TrendingUp, RefreshCw, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';
import AttentionCards from "../components/AttentionCards";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MerchantDashboard = () => {

  const { user } = useContext(AuthContext);

  const [dashboardData, setDashboardData] = useState({
    metrics: {
      activeProducts: 0,
      todayOrders: 0,
      averageRating: 0,
      storeVisits: 0,
    },
    orders: [],
    lowStock: [],
    pendingOrdersCount: 0,
    recentActivities: [],
    salesChart: []
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {

    try {
      setIsLoading(true);
      const response = await api.get('/merchant/dashboard');
      
      setDashboardData(prev => ({
        ...prev,
        ...response.data
      }));
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
      toast.error('Não foi possível carregar os dados do painel. Tente novamente mais tarde!');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'PAID': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'SHIPPED': return 'bg-green-50 text-green-700 border-green-200';
      case 'CANCELED': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'PENDING': return 'Pendente';
      case 'PAID': return 'Pago';
      case 'SHIPPED': return 'Enviado';
      case 'CANCELED': return 'Cancelado';
      default: return status;
    }
  };

  return (
    <div className="pt-6 pb-12 text-left space-y-8 max-w-7xl mx-auto">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">
          Olá, {user?.name || 'Lojista'}!
        </h1>
        <p className="text-gray-500 mt-1">Acompanhe suas vendas e produtos no Marketplace Abadeus</p>
      </div>

      {/* CARDS DE ATENÇÃO */}
      {!isLoading && (
        <AttentionCards 
          lowStock={dashboardData.lowStock} 
          pendingOrdersCount={dashboardData.pendingOrdersCount} 
        />
      )}

      {/* CARDS DE RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between h-32 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Produtos ativos</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><Package size={18} /></div>
          </div>
          <span className="text-3xl font-extrabold text-gray-900">{dashboardData.metrics?.activeProducts || 0}</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between h-32 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Pedidos hoje</span>
            <div className="p-2 bg-green-50 text-green-600 rounded-xl"><ShoppingCart size={18} /></div>
          </div>
          <span className="text-3xl font-extrabold text-gray-900">{dashboardData.metrics?.todayOrders || 0}</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between h-32 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Avaliação média</span>
            <div className="p-2 bg-yellow-50 text-yellow-600 rounded-xl"><Star size={18} /></div>
          </div>
          <span className="text-3xl font-extrabold text-gray-900">{dashboardData.metrics?.averageRating || '0.0'}</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between h-32 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Visitas na loja</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl"><TrendingUp size={18} /></div>
          </div>
          <span className="text-3xl font-extrabold text-gray-900">{dashboardData.metrics?.storeVisits || 0}</span>
        </div>
      </div>

      {/* ÁREA DO GRÁFICO */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm h-96 flex flex-col">
        <h3 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Faturamento dos últimos 7 dias</h3>
        <div className="flex-1 w-full h-full min-h-[250px]">
          {isLoading ? (
            <div className="w-full h-full flex items-center justify-center text-gray-400">Carregando gráfico...</div>
          ) : dashboardData.salesChart && dashboardData.salesChart.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboardData.salesChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVendas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(value) => `R$ ${value}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`R$ ${value.toFixed(2)}`, 'Faturamento']}
                />
                <Area type="monotone" dataKey="vendas" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorVendas)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
              <TrendingUp size={32} className="text-gray-300 mb-3" />
              <p>Sem dados suficientes para o gráfico</p>
            </div>
          )}
        </div>
      </div>

      {/* GRID INFERIOR: ÚLTIMOS PEDIDOS & TIMELINE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Tabela de últimos pedidos */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900">Últimos pedidos</h3>
          </div>
          
          {isLoading ? (
             <div className="p-12 text-center text-gray-400 flex-grow">Carregando pedidos...</div>
          ) : dashboardData.orders && dashboardData.orders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-gray-100">
                    <th className="p-4 pl-6">Pedido</th>
                    <th className="p-4">Cliente</th>
                    <th className="p-4">Data</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-right pr-6">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {dashboardData.orders.map((order) => {

                    const customerName = order.user?.name || order.customer?.name || order.customerName || 'Cliente Anônimo';
                    
                    const orderTotal = Number(order.totalAmount || order.total || 0);

                    return (
                      <tr key={order.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="p-4 pl-6 font-bold text-gray-900">#{order.id}</td>
                        <td className="p-4 text-gray-600">{customerName}</td>
                        <td className="p-4 text-gray-500">
                          {order.createdAt ? new Date(order.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '--/--'}
                        </td>
                        <td className="p-4 text-center">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusStyle(order.status)}`}>
                            {getStatusText(order.status)}
                          </span>
                        </td>
                        <td className="p-4 text-right font-medium pr-6 text-gray-900">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(orderTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-500 flex flex-col items-center justify-center flex-grow">
              <ShoppingCart size={40} className="text-gray-300 mb-3" />
              <p className="font-medium text-gray-600">Nenhum pedido recente</p>
              <p className="text-sm text-gray-400 mt-1">Os pedidos aparecerão aqui em breve</p>
            </div>
          )}
        </div>

        {/* Timeline de atividades recentes */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Atividades recentes</h3>
          
          {isLoading ? (
            <p className="text-sm text-gray-500 text-center py-4">Carregando atividades...</p>
          ) : dashboardData.recentActivities && dashboardData.recentActivities.length === 0 ? (
            <div className="text-center py-8 text-gray-500 flex flex-col items-center">
              <ShoppingBag size={32} className="mx-auto mb-3 text-gray-300" />
              <p className="font-medium text-gray-600">Sem atividades</p>
              <p className="text-sm text-gray-400 mt-1">Sua loja ainda não tem atividades</p>
            </div>
          ) : (
            <div className="space-y-6">
              {dashboardData.recentActivities.map((item, index) => (
                <div key={item.id} className="flex gap-4 relative">
                  {/* Linha vertical conectora */}
                  {index !== dashboardData.recentActivities.length - 1 && (
                    <div className="absolute left-5 top-10 bottom-[-24px] w-0.5 bg-gray-100"></div>
                  )}
                  
                  {/* Ícone dinâmico baseado no tipo de ação */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 ${item.type === 'sale' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                    {item.type === 'sale' ? <ShoppingCart size={18} /> : <RefreshCw size={18} />}
                  </div>
                  
                  {/* Texto da atividade */}
                  <div className="pt-1">
                    <p className="text-sm text-gray-900 font-bold leading-tight">{item.text}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(item.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
};

export default MerchantDashboard;