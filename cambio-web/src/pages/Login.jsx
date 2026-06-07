import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Mail, Lock, Eye, EyeOff, AlertCircle, Sparkles, BarChart3,
  ShieldCheck, Loader2, TrendingUp, Globe, DollarSign, Activity,
  ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import Logo from '../components/Logo';

const RATES = [
  { pair: 'USD/MZN', buy: '70,42', sell: '72,35', change: '+0.24', up: true },
  { pair: 'EUR/MZN', buy: '82,80', sell: '84,10', change: '+0.17', up: true },
  { pair: 'ZAR/MZN', buy: '4,65', sell: '4,82', change: '0.08', up: false },
  { pair: 'GBP/MZN', buy: '96,30', sell: '98,12', change: '+0.31', up: true },
  { pair: 'BRL/MZN', buy: '15,20', sell: '16,05', change: '0.12', up: false },
];

function useParticles(count = 30) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      r: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.4 + 0.1,
    }));
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 166, 35, ${p.opacity})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, [count]);
  return canvasRef;
}

const LiveTicker = () => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % RATES.length), 2000);
    return () => clearInterval(t);
  }, []);
  const r = RATES[index];
  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-white/[0.06] bg-white/[0.03] px-4 py-1.5 text-xs backdrop-blur-sm">
      <span className="relative inline-flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
      </span>
      <span className="font-semibold text-gray-400">{r.pair}</span>
      <span className="font-bold text-white">{r.sell}</span>
      <span className={`flex items-center gap-0.5 font-medium ${r.up ? 'text-emerald-400' : 'text-rose-400'}`}>
        {r.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
        {r.change}%
      </span>
    </div>
  );
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [focusedField, setFocusedField] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const emailRef = useRef(null);
  const canvasRef = useParticles(40);

  useEffect(() => { emailRef.current?.focus(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      const map = {
        'auth/user-not-found': 'Usuário não encontrado.',
        'auth/wrong-password': 'Senha incorreta.',
        'auth/invalid-email': 'Email inválido.',
        'auth/too-many-requests': 'Muitas tentativas. Tente novamente mais tarde.',
        'auth/invalid-credential': 'Email ou senha inválidos.',
      };
      setError(map[err.code] || 'Erro ao fazer login. Verifique suas credenciais.');
    } finally {
      setLoading(false);
    }
  };

  const rotateX = focusedField === 'email' ? 2 : focusedField === 'password' ? -2 : 0;
  const rotateY = 0;

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#070B14]">
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0" />

      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-1/4 top-1/4 h-[600px] w-[600px] animate-float-slow rounded-full bg-amber-500/4 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 h-[500px] w-[500px] animate-float rounded-full bg-violet-500/4 blur-[120px]" />
        <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] animate-float-delayed rounded-full bg-brand-500/4 blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] items-center gap-12 px-4 sm:px-6 lg:gap-20 lg:px-12">
        <section className="hidden flex-1 flex-col justify-between py-12 lg:flex" style={{ minHeight: '100dvh' }}>
          <div>
            <Logo className="text-white" />

            <div className="mt-16 max-w-xl">
              <div className="mb-6 flex items-center gap-3">
                <LiveTicker />
              </div>

              <h1 className="text-[clamp(2.5rem,4vw,4rem)] font-black leading-[1.05] tracking-tight text-white">
                Gestão de Câmbio
                <span className="mt-3 block bg-gradient-to-r from-amber-200 via-amber-400 to-amber-300 bg-clip-text text-transparent">
                  Profissional em Tempo Real
                </span>
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-gray-400">
                Monitore taxas, acompanhe spreads e tome decisões estratégicas com um painel corporativo
                feito para o mercado moçambicano.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4">
              {[
                { icon: Sparkles, label: 'Dados em tempo real', desc: 'Cotações actualizadas minuto a minuto com fontes confiáveis.', color: 'from-amber-500/15 to-amber-400/5', iconColor: 'text-amber-300' },
                { icon: BarChart3, label: 'Relatórios e auditoria', desc: 'Histórico completo, exportação de dados e controle de acesso.', color: 'from-violet-500/15 to-violet-400/5', iconColor: 'text-violet-300' },
              ].map(({ icon: Icon, label, desc, color, iconColor }) => (
                <div key={label} className={`group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br ${color} p-5 backdrop-blur-xl transition-all duration-500 hover:border-white/[0.12] hover:shadow-xl hover:shadow-white/5`}>
                  <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="relative z-10 flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 backdrop-blur-sm">
                      <Icon className={`h-5 w-5 ${iconColor}`} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{label}</p>
                      <p className="mt-1 text-sm leading-relaxed text-gray-500">{desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-white/[0.02] to-transparent backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="relative inline-flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  Mercado ao vivo
                </div>
                <span className="rounded-lg border border-white/[0.06] bg-white/[0.04] px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  Spread 0.92%
                </span>
              </div>
              <div className="p-5">
                <svg viewBox="0 0 420 160" className="h-full w-full" aria-hidden="true">
                  <defs>
                    <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f5a623" />
                      <stop offset="50%" stopColor="#fbbf24" />
                      <stop offset="100%" stopColor="#f59e0b" />
                    </linearGradient>
                    <linearGradient id="lg2" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="rgba(245, 166, 35, 0.2)" />
                      <stop offset="100%" stopColor="rgba(245, 166, 35, 0)" />
                    </linearGradient>
                  </defs>
                  <rect width="420" height="160" rx="12" fill="rgba(15, 23, 42, 0.4)" />
                  <path d="M30 110 C 55 122 80 122 105 102 C 130 82 155 97 180 77 C 205 57 230 67 255 52 C 280 37 305 47 330 32 C 355 17 380 27 390 22" fill="none" stroke="url(#lg1)" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M30 110 C 55 122 80 122 105 102 C 130 82 155 97 180 77 C 205 57 230 67 255 52 C 280 37 305 47 330 32 C 355 17 380 27 390 22 L 390 160 L 30 160 Z" fill="url(#lg2)" opacity="0.5" />
                  {[{ cx: 30, cy: 110 }, { cx: 105, cy: 102 }, { cx: 180, cy: 77 }, { cx: 255, cy: 52 }, { cx: 330, cy: 32 }, { cx: 390, cy: 22 }].map((d, i) => (
                    <circle key={i} cx={d.cx} cy={d.cy} r="3" fill="#070B14" stroke="#f5a623" strokeWidth="2" />
                  ))}
                  {[30, 60, 90, 120].map((y) => (
                    <line key={y} x1="30" y1={y} x2="390" y2={y} stroke="#1e293b" strokeWidth="0.5" strokeDasharray="4 4" opacity="0.3" />
                  ))}
                </svg>
                <div className="mt-4 grid grid-cols-5 gap-2">
                  {RATES.map((item) => (
                    <div key={item.pair} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 backdrop-blur-sm transition-all duration-300 hover:bg-white/[0.05]">
                      <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-gray-500">{item.pair}</p>
                      <p className="mt-1 text-sm font-bold text-white">{item.sell}</p>
                      <p className={`mt-0.5 flex items-center gap-0.5 text-[10px] font-medium ${item.up ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {item.up ? <ArrowUpRight className="h-2.5 w-2.5" /> : <ArrowDownRight className="h-2.5 w-2.5" />}
                        {item.change}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-5 py-4 backdrop-blur-xl">
            {[
              { value: '120+', label: 'Pares de moedas', icon: Globe },
              { value: '99.9%', label: 'Disponibilidade', icon: TrendingUp },
              { value: '24/7', label: 'Monitoramento', icon: Activity },
            ].map((stat) => {
              const StatIcon = stat.icon;
              return (
                <div key={stat.label} className="flex items-center gap-3 transition-all duration-300 hover:scale-[1.02]">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10">
                    <StatIcon className="h-4 w-4 text-amber-400/70" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-white">{stat.value}</p>
                    <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-gray-600">{stat.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex w-full items-center justify-center py-8 lg:w-[420px] lg:py-12" style={{ minHeight: '100dvh' }}>
          <div className="w-full" style={{ perspective: '1000px' }}>
            <div
              className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-gray-900/90 to-gray-950/90 p-8 shadow-2xl shadow-black/60 backdrop-blur-2xl transition-all duration-500 sm:p-10"
              style={{ transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)` }}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-amber-500/10 to-transparent" />
              <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 animate-float-slow rounded-full bg-amber-500/5 blur-3xl" />

              <div className="relative z-10">
                <div className="mb-8 text-center">
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/15 bg-amber-500/10 px-3 py-1">
                    <ShieldCheck className="h-3 w-3 text-amber-300" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">Acesso restrito</span>
                  </div>
                  <h2 className="text-2xl font-bold text-white">Bem-vindo de volta</h2>
                  <p className="mt-1.5 text-sm text-gray-500">Entre com suas credenciais para acessar o painel.</p>
                </div>

                {error && (
                  <div className="mb-6 animate-fade-in rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
                      <p className="text-sm text-red-200">{error}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-medium text-gray-300">Email</label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 transition-all duration-300 peer-focus:text-amber-400" />
                      <input
                        ref={emailRef}
                        id="email"
                        type="email"
                        value={email}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-11 py-3.5 text-sm text-gray-100 outline-none backdrop-blur-xl transition-all duration-300 placeholder:text-gray-600 focus:border-amber-500/50 focus:bg-white/10 focus:shadow-[0_0_0_1px_rgba(245,166,35,0.15),0_0_20px_rgba(245,166,35,0.05)]"
                        placeholder="seu@email.com"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="mb-2 block text-sm font-medium text-gray-300">Senha</label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 transition-all duration-300 peer-focus:text-amber-400" />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-11 py-3.5 text-sm text-gray-100 outline-none backdrop-blur-xl transition-all duration-300 placeholder:text-gray-600 focus:border-amber-500/50 focus:bg-white/10 focus:shadow-[0_0_0_1px_rgba(245,166,35,0.15),0_0_20px_rgba(245,166,35,0.05)]"
                        placeholder="••••••••"
                        autoComplete="current-password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition-colors hover:text-gray-300"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="text-xs font-medium text-gray-600 transition-all duration-200 hover:text-amber-400"
                      onClick={() => setError('Contacte o administrador para redefinir sua senha.')}
                    >
                      Esqueceu a senha?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-amber-500 to-moz-gold px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-amber-500/20 transition-all duration-300 hover:shadow-xl hover:shadow-amber-500/30 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full transition-transform duration-1000 group-hover:translate-x-full" />
                    <span className="relative flex items-center justify-center gap-2">
                      {loading ? (
                        <><Loader2 className="h-5 w-5 animate-spin" /> Entrando...</>
                      ) : (
                        <>
                          <span>Entrar no painel</span>
                        </>
                      )}
                    </span>
                  </button>
                </form>

                <div className="mt-8 flex items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                  <ShieldCheck className="h-4 w-4 text-amber-400/50" />
                  <p className="text-xs text-gray-600">Ambiente seguro com criptografia de ponta a ponta</p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-center gap-3 text-xs text-gray-700">
              <span className="font-medium">Cambio Moçambique</span>
              <span className="h-1 w-1 rounded-full bg-gray-700" />
              <span>v2.0</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;
