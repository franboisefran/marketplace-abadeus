import React from 'react';
import ClientNavbar from '../components/ClientNavbar';
import ChatContainer from '../components/ChatContainer';

export default function ChatClient() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <ClientNavbar />
      
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-stretch">
        <div className="mb-4">
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Suas Mensagens</h1>
          <p className="text-sm text-gray-500">Tire dúvidas sobre produtos ou compras diretamente com os vendedores.</p>
        </div>
        
        <div className="flex-1 flex flex-col">
          <ChatContainer />
        </div>
      </main>
    </div>
  );
}
