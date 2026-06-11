import React from 'react';
import { Users, Store, ShoppingBag, TrendingUp, MoreVertical } from 'lucide-react';
import '../styles/AdminDashboard.css'; 

const AdminDashboard = () => {

  const stats = [
    { title: 'Negócios Locais', value: '124', icon: Store, color: '#2563eb', bg: '#dbeafe' },
    { title: 'Usuários Ativos', value: '892', icon: Users, color: '#16a34a', bg: '#dcfce7' },
    { title: 'Produtos e Serviços', value: '450', icon: ShoppingBag, color: '#ea580c', bg: '#ffedd5' },
    { title: 'Interações no Mês', value: '+24%', icon: TrendingUp, color: '#9333ea', bg: '#f3e8ff' },
  ];

  const recentBusinesses = [
    { id: 1, name: 'Padaria da Dona Rita', category: 'Alimentação', status: 'Ativo', date: '10 Jun 2026' },
    { id: 2, name: 'Sérgio Encanador', category: 'Serviços', status: 'Análise', date: '09 Jun 2026' },
    { id: 3, name: 'Horta Comunitária', category: 'Agricultura', status: 'Ativo', date: '08 Jun 2026' },
    { id: 4, name: 'Costuras & Cia', category: 'Vestuário', status: 'Ativo', date: '07 Jun 2026' },
  ];

  return (
    <div className="home-dashboard">
      
      {/* Cabeçalho */}
      <div className="page-header">
        <h1>Visão Geral do Admin</h1>
        <p>Acompanhe os números gerais do Marketplace Abadeus.</p>
      </div>

      {/* Cards */}
      <div className="stats-grid">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="stat-card">
              <div 
                className="stat-icon-wrapper" 
                style={{ backgroundColor: stat.bg, color: stat.color }}
              >
                <Icon size={24} />
              </div>
              <div className="stat-info">
                <p>{stat.title}</p>
                <h3>{stat.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabela Inferior */}
      <div className="table-container">
        {/* Barra superior da tabela com Input de Pesquisa */}
        <div className="table-toolbar">
          <div className="table-search">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ color: '#94a3b8' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
            <input type="text" placeholder="Search" />
          </div>
        </div>
        
        <table className="data-table">
          <thead>
            <tr>
              <th>Nome do Negócio</th>
              <th>Categoria</th>
              <th>Status</th>
              <th>Data de Cadastro</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {recentBusinesses.map((business) => (
              <tr key={business.id}>
                <td style={{ fontWeight: 500, color: '#0f172a' }}>{business.name}</td>
                <td>{business.category}</td>
                <td>
                  <span className={`status-badge ${business.status === 'Ativo' ? 'status-active' : 'status-analysis'}`}>
                    {business.status}
                  </span>
                </td>
                <td>{business.date}</td>
                <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                  <button className="action-link" style={{ color: '#64748b' }}>
                    View
                  </button>
                  <button className="action-link" style={{ color: '#ea580c' }}>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default AdminDashboard;