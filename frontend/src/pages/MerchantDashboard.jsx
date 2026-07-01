import React, { useState, useEffect } from 'react';
import { ShoppingCart, Package, Star, TrendingUp, RefreshCw, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';
import AttentionCards from "../components/AttentionCards";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MerchantDashboard = () => {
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
    <div className="pt-6 text-left space-y-6">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Minha loja</h1>
        <p className="text-gray-500">Acompanhe suas vendas e produtos no Marketplace Abadeus</p>
      </div>

      {/* CARDS DE ATENÇÃO */}
      {!isLoading && (
        <AttentionCards 
          lowStock={dashboardData.lowStock} 
          pendingOrdersCount={dashboardData.pendingOrdersCount} 
        />
      )}

      {/* CARDS DE RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Produtos ativos</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Package size={18} /></div>
          </div>
          <span className="text-2xl font-bold text-gray-900">0</span>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Pedidos hoje</span>
            <div className="p-2 bg-green-50 text-green-600 rounded-lg"><ShoppingCart size={18} /></div>
          </div>
          <span className="text-2xl font-bold text-gray-900">0</span>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Avaliação média</span>
            <div className="p-2 bg-yellow-50 text-yellow-600 rounded-lg"><Star size={18} /></div>
          </div>
          <span className="text-2xl font-bold text-gray-900">0.0</span>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Visitas na loja</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><TrendingUp size={18} /></div>
          </div>
          <span className="text-2xl font-bold text-gray-900">0</span>
        </div>
      </div>

      {/* ÁREA DO GRÁFICO */}
      {/* ÁREA DO GRÁFICO */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-96 flex flex-col">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">Faturamento dos últimos 7 dias</h3>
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
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`R$ ${value.toFixed(2)}`, 'Faturamento']}
                />
                <Area type="monotone" dataKey="vendas" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorVendas)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">Sem dados suficientes para o gráfico</div>
          )}
        </div>
      </div>

      {/* GRID INFERIOR: ÚLTIMOS PEDIDOS & TIMELINE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Tabela de Últimos Pedidos */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">Últimos pedidos</h3>
          </div>
          <div className="p-12 text-center text-gray-500 flex flex-col items-center">
            <ShoppingCart size={40} className="text-gray-300 mb-3" />
            <p>Nenhum pedido recente</p>
          </div>
        </div>

        {/* Timeline de Atividades Recentes */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Atividades recentes</h3>
          
          {isLoading ? (
            <p className="text-sm text-gray-500 text-center py-4">Carregando atividades...</p>
          ) : dashboardData.recentActivities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ShoppingBag size={32} className="mx-auto mb-2 text-gray-300" />
              <p className="text-sm">Sua loja ainda não tem atividades</p>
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
                    <p className="text-sm text-gray-900 font-medium leading-tight">{item.text}</p>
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