import { useAuth } from '../hooks/useAuth';

function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="container">
      <div className="dashboard-card">
        
        <h1>Olá, {user?.name || 'Lojista'}!</h1>
        
        <div className="dashboard-header">
          <h2>Bem-vindo ao seu painel do Marketplace!</h2>
          <p className="dashboard-subtitle">
            Aqui você vai gerenciar seus produtos, serviços e pedidos
          </p>
        </div>
        
        <button onClick={logout} className="btn-danger">
          Sair do sistema
        </button>
      </div>
    </div>
  );
}

export default Dashboard;