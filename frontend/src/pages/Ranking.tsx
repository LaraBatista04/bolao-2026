import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Trophy, Medal } from 'lucide-react';

interface RankingItem {
  posicao: number;
  nome: string;
  pontos: number;
}

export default function Ranking() {
  const [ranking, setRanking] = useState<RankingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRanking() {
      try {
        const response = await api.get('/ranking');
        setRanking(response.data.ranking);
      } catch (error) {
        console.error('Erro ao carregar ranking:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchRanking();
  }, []);

  return (
    <div className="min-h-screen bg-[var(--color-background)] p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center space-x-4 mb-8">
          <Trophy className="w-10 h-10 text-[var(--color-secondary-500)]" />
          <h1 className="text-3xl font-bold text-white">Ranking Geral</h1>
        </div>

        {loading ? (
          <p className="text-slate-400">Carregando ranking...</p>
        ) : (
          <div className="bg-[var(--color-surface)] border border-slate-700/50 rounded-2xl overflow-hidden shadow-2xl">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-900/50 text-slate-400 text-sm uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Posição</th>
                  <th className="px-6 py-4 font-semibold">Participante</th>
                  <th className="px-6 py-4 font-semibold text-right">Pontos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {ranking.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-slate-500">
                      Nenhum participante pontuou ainda.
                    </td>
                  </tr>
                ) : (
                  ranking.map((item) => (
                    <tr key={item.nome} className="hover:bg-slate-800/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {item.posicao === 1 && <Medal className="w-6 h-6 text-yellow-400 mr-2 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" />}
                          {item.posicao === 2 && <Medal className="w-6 h-6 text-slate-300 mr-2 drop-shadow-[0_0_8px_rgba(203,213,225,0.5)]" />}
                          {item.posicao === 3 && <Medal className="w-6 h-6 text-amber-600 mr-2 drop-shadow-[0_0_8px_rgba(217,119,6,0.5)]" />}
                          {item.posicao > 3 && <span className="text-slate-500 font-bold ml-2 w-6 inline-block">{item.posicao}º</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`font-semibold ${item.posicao <= 3 ? 'text-white' : 'text-slate-300'}`}>
                          {item.nome}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-2xl font-bold text-[var(--color-primary-500)]">
                          {item.pontos}
                        </span>
                        <span className="text-sm text-slate-500 ml-1">pts</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
