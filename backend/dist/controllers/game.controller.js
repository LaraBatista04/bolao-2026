"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameController = void 0;
const prisma_1 = require("../prisma");
const football_service_1 = require("../services/football.service");
class GameController {
    static async syncGames(req, res) {
        try {
            await football_service_1.FootballService.syncMatches();
            res.json({ message: 'Sincronização iniciada/concluída' });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Erro ao sincronizar jogos' });
        }
    }
    static async listGames(req, res) {
        try {
            const games = await prisma_1.prisma.game.findMany({
                orderBy: { dataJogo: 'asc' },
            });
            res.json({ games });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Erro ao listar jogos' });
        }
    }
    static async getGameById(req, res) {
        try {
            const { id } = req.params;
            const game = await prisma_1.prisma.game.findUnique({
                where: { id: Number(id) }
            });
            if (!game) {
                res.status(404).json({ error: 'Jogo não encontrado' });
                return;
            }
            res.json({ game });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Erro ao buscar jogo' });
        }
    }
}
exports.GameController = GameController;
