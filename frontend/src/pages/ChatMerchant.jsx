import React from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import ChatContainer from '../components/ChatContainer';

export default function ChatMerchant() {
  return (
    <DashboardLayout>
      <div className="flex flex-col h-full justify-stretch">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">Central de Mensagens</h1>
          <p className="text-sm text-gray-500">Converse diretamente com seus clientes e tire dúvidas sobre produtos.</p>
        </div>
        
        <div className="flex-1 flex flex-col">
          <ChatContainer />
        </div>
      </div>
    </DashboardLayout>
  );
}
