import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('CLIENT'); 
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(''); 
  const [success, setSuccess] = useState(''); 
  const [isLoading, setIsLoading] = useState(false); 

  const navigate = useNavigate();

  const handleRegister = async (event) => {
    event.preventDefault();
    setError(''); 
    setSuccess('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem. Digite novamente!');
      return; 
    }

    setIsLoading(true); 

    try {
      await authService.register(name, email, password, role);
      
      setSuccess('Conta criada! Redirecionando...');
      setTimeout(() => navigate('/'), 2000); 
      
    } catch (axiosError) {
      const errorMessage = axiosError.response?.data?.error || "Erro ao conectar com o servidor";
      setError(errorMessage);
    } finally {
      setIsLoading(false); 
    }
  };

  return (
    <div className="container">
      <div className="auth-form">
        <h2 className="form-title">
          Criar uma conta
        </h2>

        <form onSubmit={handleRegister} noValidate>
          
          {/* campo para selecionar o tipo de conta */}
          <div className="input-group">
            <label>Tipo de Conta<span className="text-red">*</span></label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)} 
              required
              className="form-select"
            >
              <option value="CLIENT">Quero comprar (cliente)</option>
              <option value="MERCHANT">Quero vender (lojista)</option>
            </select>
          </div>

          <div className="input-group">
            <label>
              {role === 'MERCHANT' ? 'Nome da empresa' : 'Nome completo'}
              <span className="text-red">*</span>
            </label>
            <input 
              type="text" 
              placeholder={role === 'MERCHANT' ? "Digite aqui" : "Digite aqui"} 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
            />
          </div>

          <div className="input-group">
            <label>E-mail<span className="text-red">*</span></label>
            <input 
              type="email" 
              placeholder="seuemail@email.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>

          <div className="input-group">
            <label>Senha<span className="text-red">*</span></label>
            <div className="password-wrapper">
              <input 
                type={showPassword ? "text" : "password"}
                placeholder="••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
              />
              <button 
                type="button" 
                className="btn-eye" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="input-group">
            <label>Confirme a senha<span className="text-red">*</span></label>
            <div className="password-wrapper">
              <input 
                type={showPassword ? "text" : "password"}
                placeholder="••••••••" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                required 
              />
              <button 
                type="button" 
                className="btn-eye" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="error-alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="success-alert">
              <CheckCircle size={16} />
              <span>{success}</span>
            </div>
          )}
          
          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? 'Criando conta...' : 'Cadastrar'}
          </button>
        </form>
        
        <p className="register-text">
          Já tem uma conta? <Link to="/" className="register-link">Faça Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;