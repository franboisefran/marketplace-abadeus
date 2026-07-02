import React, { useState, useEffect } from 'react';
import { ShoppingCart, Package, Star, TrendingUp, RefreshCw, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';
import AttentionCards from "../components/AttentionCards";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DashboardSidebar = () => {
  const [dashboardData, setDashboardData] = useState({
    lowStock: [],
    pendingOrdersCount: 0,
    recentActivities: []
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/merchant/dashboard');
      setDashboardData(response.data);
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
      toast.error('Não foi possível carregar os dados do painel. Tente novamente mais tarde!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pt-6 pb-12 text-left space-y-8 max-w-7xl mx-auto">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Minha loja</h1>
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
          <span className="text-3xl font-extrabold text-gray-900">{dashboardData.activeProducts || 0}</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between h-32 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Pedidos hoje</span>
            <div className="p-2 bg-green-50 text-green-600 rounded-xl"><ShoppingCart size={18} /></div>
          </div>
          <span className="text-3xl font-extrabold text-gray-900">{dashboardData.ordersToday || 0}</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between h-32 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Avaliação média</span>
            <div className="p-2 bg-yellow-50 text-yellow-600 rounded-xl"><Star size={18} /></div>
          </div>
          <span className="text-3xl font-extrabold text-gray-900">{dashboardData.averageRating || '0.0'}</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between h-32 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Visitas na loja</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl"><TrendingUp size={18} /></div>
          </div>
          <span className="text-3xl font-extrabold text-gray-900">{dashboardData.storeVisits || 0}</span>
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
        
        {/* Tabela de Últimos Pedidos */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900">Últimos pedidos</h3>
          </div>
          <div className="p-12 text-center text-gray-500 flex flex-col items-center justify-center flex-grow">
            <ShoppingCart size={40} className="text-gray-300 mb-3" />
            <p className="font-medium text-gray-600">Nenhum pedido recente</p>
            <p className="text-sm text-gray-400 mt-1">Os pedidos aparecerão aqui em breve.</p>
          </div>
        </div>

        {/* Timeline de Atividades Recentes */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Atividades recentes</h3>
          
          {isLoading ? (
            <p className="text-sm text-gray-500 text-center py-4">Carregando atividades...</p>
          ) : dashboardData.recentActivities.length === 0 ? (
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

export default DashboardSidebar;