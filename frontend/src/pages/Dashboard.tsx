import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/auth.store';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Trophy, Activity, Users } from 'lucide-react';
import { api } from '../services/api';

interface ProximoJogo {
  timeCasa: string;
  timeFora: string;
  dataJogo: string;
  status: string;
}

interface DashboardData {
  pontos: number;
  posicao: number;
  proximoJogo: ProximoJogo | null;
  palpites: any[];
}

export default function Dashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData>({ pontos: 0, posicao: 0, proximoJogo: null, palpites: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const [rankingRes, gamesRes, predsRes] = await Promise.all([
          api.get('/ranking'),
          api.get('/games'),
          api.get('/predictions/my')
        ]);
        
        const ranking = rankingRes.data.ranking;
        const myRank = ranking.find((r: { nome: string }) => r.nome === user?.nome);
        
        const games = gamesRes.data.games;
        const now = new Date();
        const nextGame = games.find((g: { dataJogo: string, status: string }) => new Date(g.dataJogo) > now && g.status !== 'FINISHED');

        setData({
          pontos: myRank?.pontos || 0,
          posicao: myRank?.posicao || ranking.length + 1,
          proximoJogo: nextGame || null,
          palpites: predsRes.data.predictions || []
        });
      } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
      } finally {
        setLoading(false);
      }
    }
    if (user) {
      fetchDashboard();
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <nav className="bg-[var(--color-surface)] border-b border-slate-700/50 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Trophy className="text-[var(--color-primary-500)] w-6 h-6" />
            <span className="text-xl font-bold text-white tracking-tight">Bolão 2026</span>
          </div>
          
          <div className="flex items-center space-x-6">
            <Link to="/games" className="text-slate-300 hover:text-white transition-colors font-medium">Jogos</Link>
            <Link to="/leagues" className="text-slate-300 hover:text-white transition-colors font-medium">Grupos</Link>
            <Link to="/ranking" className="text-slate-300 hover:text-white transition-colors font-medium">Ranking Global</Link>
            <div className="flex items-center space-x-4 pl-4 border-l border-slate-700">
              <span className="text-slate-300 hidden md:inline">Olá, <span className="font-semibold text-white">{user?.nome}</span></span>
              <button
                onClick={handleLogout}
                className="text-slate-400 hover:text-red-400 transition-colors flex items-center space-x-1"
                title="Sair"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="flex items-center space-x-3 mb-8">
          <Activity className="w-8 h-8 text-[var(--color-secondary-500)]" />
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        </div>

        {loading ? (
          <div className="animate-pulse flex space-x-4">
            <div className="flex-1 space-y-6 py-1">
              <div className="h-24 bg-slate-800 rounded-2xl"></div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-[var(--color-surface)] to-slate-800 p-8 rounded-3xl border border-slate-700/50 shadow-xl relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-[var(--color-primary-500)] opacity-10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
              <h2 className="text-lg font-medium text-slate-400 mb-2">Sua Pontuação</h2>
              <div className="flex items-baseline space-x-2">
                <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary-500)] to-emerald-300">
                  {data.pontos}
                </p>
                <span className="text-xl text-slate-500 font-medium">pts</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[var(--color-surface)] to-slate-800 p-8 rounded-3xl border border-slate-700/50 shadow-xl relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-[var(--color-secondary-500)] opacity-10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
              <h2 className="text-lg font-medium text-slate-400 mb-2">Sua Posição</h2>
              <div className="flex items-baseline space-x-2">
                <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-secondary-500)] to-amber-300">
                  {data.posicao}º
                </p>
                <span className="text-xl text-slate-500 font-medium">lugar</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[var(--color-surface)] to-slate-800 p-8 rounded-3xl border border-slate-700/50 shadow-xl">
              <h2 className="text-lg font-medium text-slate-400 mb-4">Próximo Jogo</h2>
              {data.proximoJogo ? (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-white font-bold">{data.proximoJogo.timeCasa}</span>
                    </div>
                    <span className="text-slate-500 font-bold">X</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-white font-bold">{data.proximoJogo.timeFora}</span>
                    </div>
                  </div>
                  <div className="text-sm text-[var(--color-primary-500)] bg-emerald-500/10 inline-block px-3 py-1 rounded-lg">
                    {new Date(data.proximoJogo.dataJogo).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute:'2-digit' })}
                  </div>
                </div>
              ) : (
                <p className="text-slate-500 italic">Nenhum jogo agendado</p>
              )}
            </div>
          </div>
        )}
        
        {!loading && (
          <div className="mt-8 bg-gradient-to-r from-emerald-900/40 to-slate-800 border border-emerald-500/20 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0">
              <h2 className="text-2xl font-bold text-white mb-2">Convide seus amigos!</h2>
              <p className="text-emerald-100/70 max-w-lg">Crie grupos fechados (Ligas) para competir apenas com seus colegas de trabalho, família ou amigos. Gere um código de convite e compartilhe.</p>
            </div>
            <Link to="/leagues" className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/30 flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Acessar Meus Grupos</span>
            </Link>
          </div>
        )}

        {!loading && (
          <div className="mt-8">
            <div className="flex items-center space-x-3 mb-6">
              <h2 className="text-2xl font-bold text-white">Meus Palpites</h2>
            </div>
            {data.palpites.length === 0 ? (
              <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-6 text-center">
                <p className="text-slate-400 mb-4">Você ainda não deu nenhum palpite.</p>
                <Link to="/games" className="px-4 py-2 bg-[var(--color-primary-600)] text-white rounded-lg hover:bg-[var(--color-primary-500)] transition-colors">Fazer Palpites</Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.palpites.map((p: any) => (
                  <div key={p.id} className="bg-[var(--color-surface)] border border-slate-700/50 rounded-xl p-5 shadow-lg">
                    <div className="text-xs text-slate-400 mb-3 flex justify-between">
                      <span>{new Date(p.game.dataJogo).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute:'2-digit' })}</span>
                      <span className="text-[var(--color-primary-400)]">{p.game.status}</span>
                    </div>
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex flex-col items-center flex-1">
                        {p.game.escudoCasa ? <img src={p.game.escudoCasa} alt={p.game.timeCasa} className="w-8 h-8 rounded-full mb-1 bg-slate-800 p-1" /> : <div className="w-8 h-8 rounded-full bg-slate-800 mb-1" />}
                        <span className="text-sm font-semibold text-white truncate max-w-full">{p.game.timeCasa}</span>
                      </div>
                      <div className="flex items-center space-x-3 px-4">
                        <span className="text-2xl font-black text-[var(--color-primary-400)]">{p.palpiteCasa}</span>
                        <span className="text-slate-600 font-bold">X</span>
                        <span className="text-2xl font-black text-[var(--color-primary-400)]">{p.palpiteFora}</span>
                      </div>
                      <div className="flex flex-col items-center flex-1">
                        {p.game.escudoFora ? <img src={p.game.escudoFora} alt={p.game.timeFora} className="w-8 h-8 rounded-full mb-1 bg-slate-800 p-1" /> : <div className="w-8 h-8 rounded-full bg-slate-800 mb-1" />}
                        <span className="text-sm font-semibold text-white truncate max-w-full">{p.game.timeFora}</span>
                      </div>
                    </div>
                    {p.game.status === 'FINISHED' && (
                      <div className="mt-3 pt-3 border-t border-slate-700/50 flex justify-between items-center text-sm">
                        <span className="text-slate-400">Placar real: {p.game.golsCasa}x{p.game.golsFora}</span>
                        <span className="font-bold text-amber-400">+{p.pontos} pts</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
