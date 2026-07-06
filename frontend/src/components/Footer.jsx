import React from 'react';
import { Link } from 'react-router-dom';
import logoMarca from '../assets/logo-abadeus.png';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          
          {/* Logo e Info */}
          <div className="flex flex-col items-center md:items-start">
            <img src={logoMarca} alt="Logo" className="h-12 object-contain mb-2" />
            <p className="text-sm text-gray-500 text-center md:text-left">
              Conectando lojistas e clientes com segurança
            </p>
          </div>

          {/* Links úteis */}
          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
            <Link to="#" className="hover:text-blue-600 transition">Sobre nós</Link>
            <Link to="#" className="hover:text-blue-600 transition">Termos de uso</Link>
            <Link to="#" className="hover:text-blue-600 transition">Privacidade</Link>
            <Link to="#" className="hover:text-blue-600 transition">Contato</Link>
            <Link to="#" className="hover:text-blue-600 transition">Ajuda</Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-6 border-t border-gray-100 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Marketplace Abadeus por BOFEGATU. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}