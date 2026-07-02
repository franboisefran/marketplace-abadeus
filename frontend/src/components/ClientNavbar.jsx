import React from 'react';
import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { CartContext } from '../contexts/CartContext';
import { Search, User, ShoppingCart } from 'lucide-react';

export default function ClientNavbar() {
    const { cartCount } = useContext(CartContext);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo / Nome do Marketplace */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-bold text-blue-600 tracking-tight">
              Marketplace <span className="text-orange-500">Abadeus</span>
            </Link>
          </div>

          {/* Barra de Pesquisa (Escondida em telas muito pequenas) */}
          <div className="hidden sm:block flex-1 max-w-2xl mx-8">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition"
                placeholder="Buscar produtos, lojas..."
              />
            </div>
          </div>

          {/* Menus e Ações da Direita */}
          <div className="flex items-center space-x-6">
            
            <Link to="/stores" className="text-gray-600 hover:text-blue-600 font-medium text-sm transition">
                Nossas lojas
            </Link>

            {/* Ícone do Carrinho */}
            <Link to="/carrinho" className="relative p-2 text-gray-600 hover:text-blue-600 transition">
                <ShoppingCart size={24} />
                {cartCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-orange-500 rounded-full">
                    {cartCount}
                    </span>
                )}
            </Link>

            {/* Divisor vertical */}
            <div className="h-6 w-px bg-gray-300 hidden sm:block"></div>

            {/* Botão de Login / Minha Conta */}
            <Link to="/login" className="flex items-center text-gray-600 hover:text-blue-600 transition">
              <svg className="h-6 w-6 sm:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="hidden sm:block text-sm font-medium">Entrar</span>
            </Link>
            
          </div>
        </div>
      </div>
    </nav>
  );
}