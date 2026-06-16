"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FootballService = void 0;
const axios_1 = __importDefault(require("axios"));
const prisma_1 = require("../prisma");
const API_KEY = process.env.FOOTBALL_API_KEY;
const BASE_URL = 'https://api.football-data.org/v4';
const footballApi = axios_1.default.create({
    baseURL: BASE_URL,
    headers: {
        'X-Auth-Token': API_KEY,
    },
});
class FootballService {
    /**
     * Sincroniza os jogos da Copa do Mundo (Competição 'WC' ou id correspondente)
     */
    static async syncMatches() {
        try {
            console.log('🔄 Iniciando sincronização de jogos da API Football-Data.org...');
            // O código da World Cup na football-data é geralmente 'WC' ou 2000
            const response = await footballApi.get('/competitions/WC/matches');
            const matches = response.data.matches;
            if (!matches || !Array.isArray(matches)) {
                console.error('Formato de resposta inesperado da API de futebol.');
                return;
            }
            let countNew = 0;
            let countUpdated = 0;
            for (const match of matches) {
                const fixtureId = match.id;
                const timeCasa = match.homeTeam?.name || 'A Definir';
                const timeFora = match.awayTeam?.name || 'A Definir';
                const escudoCasa = match.homeTeam?.crest || null;
                const escudoFora = match.awayTeam?.crest || null;
                const dataJogo = new Date(match.utcDate);
                const status = match.status; // TIMED, IN_PLAY, PAUSED, FINISHED
                // Placar (somente tempo regulamentar para o MVP)
                const golsCasa = match.score?.fullTime?.home ?? null;
                const golsFora = match.score?.fullTime?.away ?? null;
                const existingGame = await prisma_1.prisma.game.findUnique({
                    where: { fixtureId }
                });
                if (existingGame) {
                    // Atualiza dados
                    await prisma_1.prisma.game.update({
                        where: { id: existingGame.id },
                        data: {
                            timeCasa,
                            timeFora,
                            escudoCasa,
                            escudoFora,
                            golsCasa,
                            golsFora,
                            dataJogo,
                            status
                        }
                    });
                    countUpdated++;
                }
                else {
                    // Cria novo
                    await prisma_1.prisma.game.create({
                        data: {
                            fixtureId,
                            timeCasa,
                            timeFora,
                            escudoCasa,
                            escudoFora,
                            golsCasa,
                            golsFora,
                            dataJogo,
                            status
                        }
                    });
                    countNew++;
                }
            }
            console.log(`✅ Sincronização concluída! ${countNew} novos jogos inseridos, ${countUpdated} atualizados.`);
            // Calcular pontos dos palpites para jogos finalizados
            const finishedGames = await prisma_1.prisma.game.findMany({
                where: { status: 'FINISHED' },
                include: { predictions: true }
            });
            for (const game of finishedGames) {
                if (game.golsCasa === null || game.golsFora === null)
                    continue;
                for (const pred of game.predictions) {
                    let pontos = 0;
                    const isExact = pred.palpiteCasa === game.golsCasa && pred.palpiteFora === game.golsFora;
                    const isDraw = game.golsCasa === game.golsFora;
                    const predIsDraw = pred.palpiteCasa === pred.palpiteFora;
                    const homeWins = game.golsCasa > game.golsFora;
                    const predHomeWins = pred.palpiteCasa > pred.palpiteFora;
                    const awayWins = game.golsFora > game.golsCasa;
                    const predAwayWins = pred.palpiteFora > pred.palpiteCasa;
                    if (isExact) {
                        pontos = 10;
                    }
                    else if (isDraw && predIsDraw) {
                        pontos = 5;
                    }
                    else if (homeWins && predHomeWins) {
                        pontos = 5;
                    }
                    else if (awayWins && predAwayWins) {
                        pontos = 5;
                    }
                    if (pred.pontos !== pontos) {
                        await prisma_1.prisma.prediction.update({
                            where: { id: pred.id },
                            data: { pontos }
                        });
                    }
                }
            }
            console.log(`🏆 Pontuações recalculadas.`);
        }
        catch (error) {
            console.error('❌ Erro na sincronização:', error.response?.data || error.message);
            // Monitorar os headers de rate limit
            if (error.response?.headers) {
                console.log('Rate Limit Headers:', {
                    'x-requests-available-minute': error.response.headers['x-requests-available-minute'],
                });
            }
        }
    }
}
exports.FootballService = FootballService;
