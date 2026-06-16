import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/auth.store';
import { useNavigate, Link } from 'react-router-dom';
import { Users, Plus, KeyRound, Trophy, LogOut } from 'lucide-react';
import { api } from '../services/api';

interface League {
  id: number;
  nome: string;
  codigo: string;
  _count: { members: number };
  owner: { nome: string };
}

interface RankingMember {
  id: number;
  nome: string;
  pontos: number;
  posicao: number;
}

export default function Leagues() {
  const { user, logout } = useAuthStore();
  const [leagues, setLeagues] = useState<League[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [newLeagueName, setNewLeagueName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  // Selected League state
  const [selectedLeague, setSelectedLeague] = useState<League | null>(null);
  const [ranking, setRanking] = useState<RankingMember[]>([]);

  useEffect(() => {
    fetchLeagues();
  }, []);

  const fetchLeagues = async () => {
    try {
      setLoading(true);
      const res = await api.get('/leagues/my');
      setLeagues(res.data.leagues);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRanking = async (league: League) => {
    try {
      const res = await api.get(`/leagues/${league.id}/ranking`);
      setRanking(res.data.ranking);
      setSelectedLeague(league);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateLeague = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/leagues', { nome: newLeagueName });
      setNewLeagueName('');
      setShowCreate(false);
      fetchLeagues();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao criar grupo');
    }
  };

  const handleJoinLeague = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/leagues/join', { codigo: inviteCode });
      setInviteCode('');
      setShowJoin(false);
      fetchLeagues();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao entrar no grupo');
    }
  };

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <nav className="bg-[var(--color-surface)] border-b border-slate-700/50 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2">
            <Trophy className="text-[var(--color-primary-500)] w-6 h-6" />
            <span className="text-xl font-bold text-white tracking-tight">Bolão 2026</span>
          </Link>
          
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex items-center space-x-3">
          <Users className="w-8 h-8 text-[var(--color-primary-500)]" />
          <h1 className="text-3xl font-bold text-white">Meus Grupos</h1>
        </div>
        
        <div className="flex space-x-4">
          <button
            onClick={() => { setShowJoin(true); setError(''); }}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors border border-slate-700"
          >
            <KeyRound className="w-5 h-5 text-emerald-400" />
            <span>Entrar com Código</span>
          </button>
          
          <button
            onClick={() => { setShowCreate(true); setError(''); }}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-[var(--color-primary-600)] to-[var(--color-primary-500)] hover:scale-105 text-white rounded-xl transition-all shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-5 h-5" />
            <span>Criar Grupo</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lista de Grupos */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-xl font-semibold text-slate-300 mb-4">Suas Ligas</h2>
          
          {loading ? (
            <div className="animate-pulse bg-slate-800/50 h-32 rounded-2xl"></div>
          ) : leagues.length === 0 ? (
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-6 text-center">
              <Trophy className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">Você ainda não participa de nenhum grupo.</p>
            </div>
          ) : (
            leagues.map(league => (
              <div 
                key={league.id}
                onClick={() => fetchRanking(league)}
                className={`bg-slate-800/50 border rounded-2xl p-5 cursor-pointer transition-all hover:bg-slate-800 ${selectedLeague?.id === league.id ? 'border-[var(--color-primary-500)] shadow-lg shadow-emerald-500/10' : 'border-slate-700/50'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-white">{league.nome}</h3>
                  <span className="text-xs font-mono bg-slate-900 text-[var(--color-primary-400)] px-2 py-1 rounded-md">
                    {league.codigo}
                  </span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-slate-400">
                  <span className="flex items-center"><Users className="w-4 h-4 mr-1"/> {league._count.members} membros</span>
                  <span>Criado por: {league.owner.nome === user?.nome ? 'Você' : league.owner.nome}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Ranking do Grupo Selecionado */}
        <div className="lg:col-span-2">
          {selectedLeague ? (
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-700/50">
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center">
                    <Trophy className="w-6 h-6 text-amber-400 mr-2" />
                    Ranking: {selectedLeague.nome}
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">Código para convidar amigos: <span className="font-mono text-emerald-400 font-bold ml-1">{selectedLeague.codigo}</span></p>
                </div>
              </div>

              <div className="space-y-3">
                {ranking.map(member => (
                  <div key={member.id} className={`flex items-center p-4 rounded-xl ${member.nome === user?.nome ? 'bg-[var(--color-primary-500)]/10 border border-[var(--color-primary-500)]/30' : 'bg-slate-900/50'}`}>
                    <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold mr-4 ${member.posicao === 1 ? 'bg-amber-400 text-amber-900' : member.posicao === 2 ? 'bg-slate-300 text-slate-800' : member.posicao === 3 ? 'bg-amber-700 text-amber-100' : 'bg-slate-800 text-slate-400'}`}>
                      {member.posicao}º
                    </div>
                    <div className="flex-1">
                      <p className={`font-semibold ${member.nome === user?.nome ? 'text-emerald-400' : 'text-white'}`}>
                        {member.nome} {member.nome === user?.nome && '(Você)'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-white">{member.pontos}</p>
                      <p className="text-xs text-slate-500 uppercase tracking-wider">Pontos</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-12 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
              <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
                <Trophy className="w-10 h-10 text-slate-600" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Selecione um Grupo</h3>
              <p className="text-slate-400 max-w-sm">Clique em um dos seus grupos ao lado para ver o ranking exclusivo e competir com seus amigos.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Criar Grupo */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--color-surface)] border border-slate-700 p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4">Criar Novo Grupo</h3>
            {error && <div className="bg-red-500/10 text-red-400 p-3 rounded-lg text-sm mb-4">{error}</div>}
            <form onSubmit={handleCreateLeague}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-2">Nome do Grupo</label>
                <input
                  type="text"
                  value={newLeagueName}
                  onChange={(e) => setNewLeagueName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-[var(--color-primary-500)] focus:outline-none"
                  placeholder="Ex: Bolão da Firma"
                  required
                />
              </div>
              <div className="flex space-x-3">
                <button type="button" onClick={() => setShowCreate(false)} className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 py-3 px-4 bg-gradient-to-r from-[var(--color-primary-600)] to-[var(--color-primary-500)] hover:scale-[1.02] text-white font-semibold rounded-xl transition-all">Criar Grupo</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Entrar no Grupo */}
      {showJoin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--color-surface)] border border-slate-700 p-6 rounded-2xl w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4">Entrar em um Grupo</h3>
            {error && <div className="bg-red-500/10 text-red-400 p-3 rounded-lg text-sm mb-4">{error}</div>}
            <form onSubmit={handleJoinLeague}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-2">Código de Convite</label>
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-[var(--color-primary-500)] focus:outline-none uppercase font-mono tracking-wider"
                  placeholder="Ex: COPA26"
                  maxLength={10}
                  required
                />
              </div>
              <div className="flex space-x-3">
                <button type="button" onClick={() => setShowJoin(false)} className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 py-3 px-4 bg-gradient-to-r from-[var(--color-primary-600)] to-[var(--color-primary-500)] hover:scale-[1.02] text-white font-semibold rounded-xl transition-all">Entrar</button>
              </div>
            </form>
          </div>
        </div>
      )}
      </main>
    </div>
  );
}
