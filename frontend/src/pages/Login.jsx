import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ User_Name: '', Password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.User_Name, form.Password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-logo">🏗️</div>
        <h2>Welcome Back</h2>
        <p className="auth-sub">Sign in to DAB Enterprise SMS</p>

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Username</label>
            <input name="User_Name" value={form.User_Name} onChange={handle} placeholder="Enter your username" required autoFocus />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="Password" value={form.Password} onChange={handle} placeholder="Enter your password" required />
          </div>
          {error && <p className="error-msg">⚠️ {error}</p>}
          <button className="btn btn-primary btn-full" disabled={loading}>
            {loading ? '⏳ Signing in...' : '🔐 Sign In'}
          </button>
        </form>

        <div className="auth-divider">or</div>
        <p style={{ textAlign: 'center', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}
