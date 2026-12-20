import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/Store.jsx';
import GuitarArt from '../components/GuitarArt.jsx';
import GoogleButton from '../components/GoogleButton.jsx';

function AuthForm({ mode }) {
  const { login, register, googleLogin, toast, user } = useStore();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const isLogin = mode === 'login';
  if (user) return <Navigate to={loc.state?.from || (user.role === 'admin' ? '/admin' : '/')} replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!isLogin && !f.name.trim()) return toast('Enter your name', 'error');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return toast('Enter a valid email address', 'error');
    if (f.password.length < 6) return toast('Password must be at least 6 characters', 'error');
    setBusy(true);
    try {
      const u = await (isLogin ? login({ email: f.email, password: f.password }) : register(f));
      toast(isLogin ? `Welcome back, ${u.name.split(' ')[0]}` : 'Your account is ready');
      nav(loc.state?.from || (u.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) { toast(err.message, 'error'); setBusy(false); }
  };

  const onGoogle = async (credential) => {
    try {
      const u = await googleLogin(credential);
      toast(`Welcome, ${u.name.split(' ')[0]}`);
      nav(loc.state?.from || (u.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="container-x grid min-h-[70vh] items-center gap-10 py-12 md:grid-cols-2">
      <div className="hidden justify-center md:flex"><GuitarArt className="h-96 w-auto -rotate-12 drop-shadow-xl" /></div>
      <div className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-sand/70 bg-white/60 p-8">
        <h1 className="text-4xl font-semibold">{isLogin ? 'Log in' : 'Create your account'}</h1>
        <form onSubmit={submit} noValidate className="space-y-4">
          {!isLogin && <div><label className="label" htmlFor="name">Full name</label><input id="name" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></div>}
          <div><label className="label" htmlFor="email">Email address</label><input id="email" type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></div>
          <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={isLogin ? 'current-password' : 'new-password'} /></div>
          <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}</button>
        </form>
        {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <>
            <div className="flex items-center gap-3 text-xs text-walnut/60"><span className="h-px flex-1 bg-sand" />or<span className="h-px flex-1 bg-sand" /></div>
            <GoogleButton onCredential={onGoogle} />
          </>
        )}
        <p className="text-center text-sm text-walnut/80">{isLogin ? 'New here?' : 'Already have an account?'} <Link to={isLogin ? '/register' : '/login'} state={loc.state} className="font-semibold text-gold underline">{isLogin ? 'Create an account' : 'Log in'}</Link></p>
      </div>
    </div>
  );
}
export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;