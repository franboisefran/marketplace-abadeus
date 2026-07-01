import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function SalesChart({ data, loading, error }) {
  if (loading) return <div className="h-80 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-200">Carregando...</div>;
  if (error) return <div className="h-80 bg-red-50 rounded-xl flex items-center justify-center border border-red-200 text-red-600">Erro ao carregar gráfico</div>;
  
  const chartData = Array.isArray(data) ? data : [];

  if (chartData.length === 0) return <div className="h-80 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-200">Sem dados para exibir</div>;

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-80">
      <h3 className="text-lg font-semibold mb-4">Tendência de vendas</h3>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" fontSize={12} />
          <YAxis fontSize={12} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
          <Line 
            type="monotone" 
            dataKey="vendas" 
            stroke="#2563eb" 
            strokeWidth={2} 
            dot={{ r: 4 }} 
            activeDot={{ r: 6 }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}