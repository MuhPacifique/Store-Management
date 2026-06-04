import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ User_Name: '', Password: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault(); setError('');
    if (form.Password !== form.confirm) return setError('Passwords do not match');
    try {
      await api.post('/auth/register', { User_Name: form.User_Name, Password: form.Password });
      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1600);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-logo">🏗️</div>
        <h2>Create Account</h2>
        <p className="auth-sub">Join DAB Enterprise SMS</p>

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Username</label>
            <input name="User_Name" value={form.User_Name} onChange={handle} placeholder="Choose a username" required autoFocus />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="Password" value={form.Password} onChange={handle} placeholder="Create a password" required />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" name="confirm" value={form.confirm} onChange={handle} placeholder="Repeat your password" required />
          </div>
          {error && <p className="error-msg">⚠️ {error}</p>}
          {success && <p className="success-msg">✅ {success}</p>}
          <button className="btn btn-primary btn-full">✨ Create Account</button>
        </form>

        <div className="auth-divider">or</div>
        <p style={{ textAlign: 'center', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
