import React from 'react';
import { Construction, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function UnderConstruction({ title }) {
  const navigate = useNavigate();

  return (
    <div className="home-dashboard" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', padding: '40px' }}>
      <div style={{ backgroundColor: '#fff7ed', color: '#ea580c', padding: '24px', borderRadius: '50%', marginBottom: '24px' }}>
        <Construction size={48} />
      </div>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#0f172a', margin: '0 0 12px 0' }}>
        Página de {title}
      </h1>
      <p style={{ fontSize: '1rem', color: '#64748b', maxWidth: '400px', margin: '0 0 24px 0', lineHeight: 1.5 }}>
        Esta funcionalidade ainda está em desenvolvimento. Em breve você poderá gerenciar e visualizar todos os dados de {title.toLowerCase()} aqui!
      </p>
      <button 
        onClick={() => navigate(-1)}
        className="btn-primary"
        style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', fontSize: '0.875rem' }}
      >
        <ArrowLeft size={16} />
        Voltar
      </button>
    </div>
  );
}

export default UnderConstruction;
