import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuthStore } from '../stores/auth.store';
import { useNavigate, Link } from 'react-router-dom';
import { Trophy, LogOut } from 'lucide-react';

interface Game {
  id: number;
  fixtureId: number;
  timeCasa: string;
  timeFora: string;
  escudoCasa: string | null;
  escudoFora: string | null;
  golsCasa: number | null;
  golsFora: number | null;
  dataJogo: string;
  status: string;
}

interface Prediction {
  gameId: number;
  palpiteCasa: number;
  palpiteFora: number;
}

export default function Games() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [games, setGames] = useState<Game[]>([]);
  const [predictions, setPredictions] = useState<Record<number, Prediction>>({});
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const [gamesRes, predsRes] = await Promise.all([
          api.get('/games'),
          api.get('/predictions/my')
        ]);
        setGames(gamesRes.data.games);
        
        const predsMap: Record<number, Prediction> = {};
        predsRes.data.predictions.forEach((p: { gameId: number, palpiteCasa: number, palpiteFora: number }) => {
          predsMap[p.gameId] = {
            gameId: p.gameId,
            palpiteCasa: p.palpiteCasa,
            palpiteFora: p.palpiteFora
          };
        });
        setPredictions(predsMap);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleSync = async () => {
    try {
      await api.post('/games/sync');
      alert('Sincronização concluída! Recarregando...');
      window.location.reload();
    } catch {
      alert('Erro na sincronização');
    }
  };

  const handlePredictionChange = (gameId: number, type: 'casa' | 'fora', value: string) => {
    const num = parseInt(value);
    if (isNaN(num)) return;

    setPredictions(prev => ({
      ...prev,
      [gameId]: {
        ...prev[gameId],
        gameId,
        [type === 'casa' ? 'palpiteCasa' : 'palpiteFora']: num
      }
    }));
  };

  const handleSavePrediction = async (gameId: number) => {
    const pred = predictions[gameId];
    if (!pred || pred.palpiteCasa === undefined || pred.palpiteFora === undefined) {
      alert('Preencha os dois placares');
      return;
    }

    try {
      await api.post('/predictions', pred);
      alert('Palpite salvo com sucesso!');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const err = error as { response?: { data?: { error?: string } } };
        alert(err.response?.data?.error || 'Erro ao salvar palpite');
      } else {
        alert('Erro ao salvar palpite');
      }
    }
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

      <main className="max-w-4xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Jogos da Copa 2026</h1>
          <button 
            onClick={handleSync}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-slate-600 transition-colors text-sm"
          >
            Sincronizar Jogos Agora
          </button>
        </div>

        {loading ? (
          <p className="text-slate-400">Carregando jogos...</p>
        ) : (
          <div className="grid gap-4">
            {games.length === 0 ? (
              <p className="text-slate-400">Nenhum jogo cadastrado. Clique em Sincronizar.</p>
            ) : (
              games.map((game) => {
                const limitTime = new Date(new Date(game.dataJogo).getTime() - 5 * 60000);
                const isBlocked = new Date() > limitTime;
                const pred = predictions[game.id];

                return (
                  <div key={game.id} className="bg-[var(--color-surface)] border border-slate-700/50 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between shadow-lg gap-4">
                    <div className="text-sm text-slate-400 w-full md:w-32 text-center md:text-left">
                      {new Date(game.dataJogo).toLocaleString('pt-BR', { 
                        day: '2-digit', month: '2-digit', hour: '2-digit', minute:'2-digit' 
                      })}
                      <div className="text-xs mt-1 text-[var(--color-primary-500)]">{game.status}</div>
                    </div>
                    
                    <div className="flex items-center space-x-4 flex-1 justify-center w-full">
                      <div className="flex items-center space-x-3 flex-1 justify-end">
                        <span className="text-white font-semibold truncate">{game.timeCasa}</span>
                        {game.escudoCasa ? <img src={game.escudoCasa} alt={game.timeCasa} className="w-8 h-8 rounded-full bg-slate-800 p-1" /> : <div className="w-8 h-8 rounded-full bg-slate-800" />}
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input 
                          type="number" 
                          min="0"
                          title="Palpite Time da Casa"
                          aria-label="Palpite Time da Casa"
                          placeholder="0"
                          disabled={isBlocked}
                          value={pred?.palpiteCasa ?? ''}
                          onChange={(e) => handlePredictionChange(game.id, 'casa', e.target.value)}
                          className="w-12 h-12 text-center text-xl font-bold bg-slate-900 border border-slate-700 rounded-lg text-white focus:border-[var(--color-secondary-500)] focus:ring-1 focus:ring-[var(--color-secondary-500)] outline-none disabled:opacity-50"
                        />
                        <span className="text-slate-500 font-bold">X</span>
                        <input 
                          type="number" 
                          min="0"
                          title="Palpite Time de Fora"
                          aria-label="Palpite Time de Fora"
                          placeholder="0"
                          disabled={isBlocked}
                          value={pred?.palpiteFora ?? ''}
                          onChange={(e) => handlePredictionChange(game.id, 'fora', e.target.value)}
                          className="w-12 h-12 text-center text-xl font-bold bg-slate-900 border border-slate-700 rounded-lg text-white focus:border-[var(--color-secondary-500)] focus:ring-1 focus:ring-[var(--color-secondary-500)] outline-none disabled:opacity-50"
                        />
                      </div>

                      <div className="flex items-center space-x-3 flex-1 justify-start">
                        {game.escudoFora ? <img src={game.escudoFora} alt={game.timeFora} className="w-8 h-8 rounded-full bg-slate-800 p-1" /> : <div className="w-8 h-8 rounded-full bg-slate-800" />}
                        <span className="text-white font-semibold truncate">{game.timeFora}</span>
                      </div>
                    </div>
                    
                    <div className="w-full md:w-32 text-center md:text-right">
                      {game.status === 'FINISHED' ? (
                        <div className="text-xs font-bold px-3 py-1 bg-slate-800 text-slate-300 rounded-lg">
                          Placar Real: {game.golsCasa}x{game.golsFora}
                        </div>
                      ) : (
                        <button 
                          onClick={() => handleSavePrediction(game.id)}
                          disabled={isBlocked}
                          className="w-full px-4 py-2 bg-gradient-to-r from-[var(--color-secondary-500)] to-amber-500 hover:from-amber-500 hover:to-amber-500 text-slate-900 font-bold rounded-lg transition-all text-sm shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isBlocked ? 'Fechado' : 'Salvar'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>
    </div>
  );
}
