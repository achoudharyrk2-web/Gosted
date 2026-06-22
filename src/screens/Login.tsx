import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Swords, Mail, Lock, User, Sparkles } from 'lucide-react';

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isSignUp) {
      const { error } = await signUp(email, password, username);
      if (error) setError(error.message);
      else {
        setError('Account created! Please log in.');
        setIsSignUp(false);
      }
    } else {
      const { error } = await signIn(email, password);
      if (error) setError(error.message);
      else navigate('/');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 relative page-enter">
      {/* Ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full opacity-20 blur-3xl pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.4) 0%, transparent 70%)' }} />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full opacity-15 blur-3xl pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.3) 0%, transparent 70%)' }} />

      <div className="text-center mb-10 relative z-10">
        <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-6 group" style={{
          background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.15), rgba(220, 38, 38, 0.1))',
          border: '1px solid rgba(255, 69, 0, 0.2)',
          boxShadow: '0 0 40px rgba(255, 69, 0, 0.15), inset 0 1px 0 rgba(255,255,255,0.1)',
        }}>
          <Swords size={36} className="text-ax-orange-light glow-icon" />
          <Sparkles size={14} className="absolute -top-1 -right-1 text-yellow-400 animate-pulse" />
        </div>
        <h1 className="text-3xl font-gaming font-black text-white tracking-widest mb-2">
          ARENA<span className="gradient-text">X</span>
        </h1>
        <p className="text-ax-muted text-sm font-medium tracking-wide">Free Fire Tournament Platform</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
        {isSignUp && (
          <div className="relative group">
            <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="ax-input pl-12"
              required
            />
          </div>
        )}
        <div className="relative group">
          <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="ax-input pl-12"
            required
          />
        </div>
        <div className="relative group">
          <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="ax-input pl-12"
            required
            minLength={6}
          />
        </div>

        {error && (
          <div className={`text-sm text-center py-3 px-4 rounded-xl font-medium ${
            error.includes('created') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full relative group overflow-hidden"
        >
          <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-orange-600/30 via-red-600/20 to-orange-600/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
          <span className="relative ax-btn-primary py-3.5 block text-center">
            {loading ? 'Please wait...' : isSignUp ? 'CREATE ACCOUNT' : 'LOGIN'}
          </span>
        </button>
      </form>

      <p className="text-center text-sm text-ax-muted mt-8 relative z-10">
        {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button
          onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
          className="text-ax-orange-light font-gaming font-bold hover:text-ax-orange transition-colors tracking-wider"
        >
          {isSignUp ? 'LOGIN' : 'SIGN UP'}
        </button>
      </p>
    </div>
  );
}
