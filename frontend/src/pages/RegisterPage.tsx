import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';

import { api } from '../services/api';
import { useAuthStore } from '../stores/auth.store';

export default function Register() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const response = await api.post('/auth/register', { nome, email, senha });
      login(response.data.user, response.data.token);
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axErr = err as { response?: { data?: { error?: string } } };
        setError(axErr.response?.data?.error || 'Erro ao fazer cadastro');
      } else {
        setError('Erro ao fazer cadastro');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] px-4">
      <div className="max-w-md w-full bg-[var(--color-surface)] rounded-2xl shadow-2xl p-8 border border-slate-700/50">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-tr from-[var(--color-secondary-500)] to-amber-500 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-yellow-500/20">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Criar Conta</h2>
          <p className="text-slate-400 mt-2 text-center">Junte-se ao bolão e mostre que você entende de futebol</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-lg text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Nome Completo</label>
            <input
              type="text"
              value={nome}
              autoComplete="name"
              onChange={(e) => setNome(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-[var(--color-secondary-500)] focus:border-transparent transition-all text-white placeholder-slate-500"
              placeholder="Seu nome"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">E-mail</label>
            <input
              type="email"
              value={email}
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-[var(--color-secondary-500)] focus:border-transparent transition-all text-white placeholder-slate-500"
              placeholder="seu@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Senha</label>
            <input
              type="password"
              value={senha}
              autoComplete="new-password"
              onChange={(e) => setSenha(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-[var(--color-secondary-500)] focus:border-transparent transition-all text-white placeholder-slate-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 mt-2 bg-gradient-to-r from-[var(--color-secondary-500)] to-amber-500 hover:from-amber-500 hover:to-amber-500 text-slate-900 rounded-xl font-bold shadow-lg shadow-yellow-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            Cadastrar
          </button>
        </form>

        <p className="mt-6 text-center text-slate-400">
          Já tem uma conta?{' '}
          <Link to="/login" className="text-[var(--color-secondary-500)] hover:text-amber-400 font-medium transition-colors">
            Fazer login
          </Link>
        </p>
      </div>
    </div>
  );
}
