import React from 'react';
import { AlertTriangle, Clock } from 'lucide-react';

const AttentionCards = ({ lowStock = [], pendingOrdersCount = 0 }) => {
  // Se o stock estiver normal e não houver pedidos pendentes, o componente não renderiza nada
  if (lowStock.length === 0 && pendingOrdersCount === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
      
      {/* Card de Alerta: Stock Baixo */}
      {lowStock.length > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl shadow-sm flex items-start gap-3">
          <div className="p-2 bg-amber-100 text-amber-700 rounded-lg shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-amber-900 text-base">Estoque Baixo</h4>
            <p className="text-sm text-amber-700 mt-0.5">
              Você tem {lowStock.length} {lowStock.length === 1 ? 'produto' : 'produtos'} quase sem unidades disponíveis.
            </p>
            <div className="mt-2 text-xs text-amber-800 font-medium max-h-20 overflow-y-auto space-y-0.5">
              {lowStock.map(prod => (
                <div key={prod.id}>• {prod.name} ({prod.stock} un.)</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Card de Alerta: Pedidos Pendentes */}
      {pendingOrdersCount > 0 && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl shadow-sm flex items-start gap-3">
          <div className="p-2 bg-red-100 text-red-700 rounded-lg shrink-0">
            <Clock size={20} />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-red-900 text-base">Atenção Necessária</h4>
            <p className="text-sm text-red-700 mt-0.5">
              Existem {pendingOrdersCount} {pendingOrdersCount === 1 ? 'pedido aguardando' : 'pedidos aguardando'} envio ou aprovação.
            </p>
          </div>
        </div>
      )}

    </div>
  );
};

export default AttentionCards;