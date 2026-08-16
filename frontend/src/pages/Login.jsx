import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

const Login = () => {
  const { login, register } = useContext(AppContext);
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const data = mode === 'login' ? await login(email, password) : await register(name, email, password);
    if (data.success) {
      navigate('/');
    } else {
      setError(data.message || 'Something went wrong');
    }
  };

  return (
    <div className="auth-page">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>{mode === 'login' ? 'Log in' : 'Sign up'}</h2>
<p className="auth-subtitle">
  {mode === 'login'
    ? 'Sign in to pick up where you left off.'
    : 'Set up your account to start solving.'}
</p>
        {mode === 'signup' && (
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        )}
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="error">{error}</p>}
        <button type="submit">{mode === 'login' ? 'Log in' : 'Sign up'}</button>
        <p onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="toggle-mode">
          {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
        </p>
      </form>
    </div>
  );
};

export default Login;
