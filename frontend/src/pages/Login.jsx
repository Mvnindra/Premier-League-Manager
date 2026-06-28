import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Eye, EyeOff, Loader2 } from 'lucide-react';
import { authApi } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await authApi.login(form);
      login(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-pl-gradient flex-col justify-between p-12 relative overflow-hidden">
        

<div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

        <img
    src="/logos/stadium.jpg"
    alt=""
    className="absolute inset-0 w-full h-full object-cover opacity-40"
/>

<div className="absolute inset-0 bg-gradient-to-br from-[#2c0038]/45 via-[#4a005d]/40 to-[#2c0038]/55" />


        <div className="relative z-10 flex flex-col items-center text-center translate-y-20">

  <img
  src="/logos/premier-league-logo.png"
  alt="Premier League"
  className="
    w-[460px]
    xl:w-[520px]
    mb-2
    brightness-125
    contrast-110
    drop-shadow-[0_0_70px_rgba(255,255,255,0.08)]
    select-none
    pointer-events-none
  "
/>


  <div className="mt-4 mb-8 px-5 py-2 rounded-full bg-black/30
border border-pl-green/30
shadow-[0_0_20px_rgba(0,255,135,0.15)]">
    <span className="text-pl-green font-bold">
      SEASON 2025/26
    </span>
  </div>

  <h2 className="text-white text-5xl font-black leading-tight">
    The Beautiful
    <br />
    <span className="text-pl-green">Game.</span>
    <br />
    Beautifully
    <br />
    Managed.
  </h2>

</div>

  
 
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="
w-full
max-w-lg
bg-[#18172d]/95
rounded-[30px]
border
border border-white/15
shadow-2xl
backdrop-blur-2xl
p-10
"
        >
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-9 h-9 rounded-xl bg-pl-gradient flex items-center justify-center">
              <Shield className="w-5 h-5 text-pl-green" />
            </div>
            <p className="text-white font-bold">Premier League MS</p>
          </div>

          <h1 className="text-white font-black text-5xl mb-3">Welcome back</h1>
          <p className="text-text-muted text-base mb-10">Sign in to your admin account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
  <label className="block text-xs font-semibold text-text-dim uppercase tracking-wider mb-1.5">
    Username
  </label>

  <div className="relative">

    <svg
      className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M12 12a5 5 0 100-10 5 5 0 000 10zm-7 9a7 7 0 0114 0"/>
    </svg>

    <input
      className="form-input pl-12"
      placeholder="admin"
      value={form.username}
      onChange={e =>
        setForm(f => ({
          ...f,
          username: e.target.value
        }))
      }
      required
      autoFocus
    />

  </div>
</div>
            <div>
              <label className="block text-xs font-semibold text-text-dim uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  className="form-input pr-11"
                  type={show ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white">
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <button type="submit" className="
w-full
justify-center
rounded-2xl
bg-pl-green
text-black
font-black
text-lg
py-4
hover:scale-[1.03]
hover:shadow-[0_0_35px_rgba(0,255,135,0.45)]
active:scale-100
transition-all
" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-8 text-center">

  <p className="text-xs uppercase tracking-[0.3em] text-text-muted">
    Demo Login
  </p>

  <div className="mt-3 rounded-2xl border border-white/10 bg-dark-700 py-3 flex items-center justify-center">

    <span className="text-pl-green font-bold px-8">
        admin
    </span>

    <div className="w-px h-6 bg-white/20" />

    <span className="text-pl-green font-bold px-8">
        admin123
    </span>

</div>

</div>
        </motion.div>
      </div>
    </div>
  );
}
