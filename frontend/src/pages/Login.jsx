import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import logoMarca from '../assets/logo-abadeus.png';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); 
  const [isLoading, setIsLoading] = useState(false); 
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  const { login } = useAuth(); 
  const navigate = useNavigate(); 

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const userData = await login(email, password, rememberMe);
      
      if (userData.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (userData.role === 'MERCHANT') {
        navigate('/painel-lojista');
      } else {
        navigate('/dashboard');
      }
      
    } catch (axiosError) {
      const errorMessage = axiosError.response?.data?.error || "E-mail ou senha incorretos";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-form">
        
        <div className="logo-wrapper">
          <img src={logoMarca} alt="Logo" />
        </div>

        <h2 className="form-title">Faça login no Marketplace</h2>

        <form onSubmit={handleLogin} noValidate>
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

          <div className="checkbox-group">
            <input 
              type="checkbox" 
              id="remember" 
              checked={rememberMe} 
              onChange={(e) => setRememberMe(e.target.checked)} 
            />
            <label htmlFor="remember">Lembre de mim</label>
          </div>

          {error && (
            <div className="error-alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? 'Entrando...' : 'Login'}
          </button>
        </form>

        <p className="register-text">
          Ainda não tem uma conta?{' '}
          <Link to="/register" className="register-link">
            Cadastre-se
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
