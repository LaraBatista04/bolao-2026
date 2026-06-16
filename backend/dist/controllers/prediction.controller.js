"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PredictionController = void 0;
const prisma_1 = require("../prisma");
class PredictionController {
    static async savePrediction(req, res) {
        try {
            const userId = req.userId;
            const { gameId, palpiteCasa, palpiteFora } = req.body;
            if (typeof palpiteCasa !== 'number' || typeof palpiteFora !== 'number') {
                res.status(400).json({ error: 'Palpites devem ser números' });
                return;
            }
            const game = await prisma_1.prisma.game.findUnique({
                where: { id: Number(gameId) }
            });
            if (!game) {
                res.status(404).json({ error: 'Jogo não encontrado' });
                return;
            }
            // Regra: Bloquear 5 minutos antes
            const now = new Date();
            const limitTime = new Date(game.dataJogo.getTime() - 5 * 60000); // -5 minutos
            if (now > limitTime) {
                res.status(403).json({ error: 'Tempo esgotado. Palpites fecham 5 minutos antes da partida.' });
                return;
            }
            // Upsert: Cria ou atualiza
            const prediction = await prisma_1.prisma.prediction.upsert({
                where: {
                    userId_gameId: {
                        userId: userId,
                        gameId: game.id,
                    }
                },
                update: {
                    palpiteCasa,
                    palpiteFora
                },
                create: {
                    userId,
                    gameId: game.id,
                    palpiteCasa,
                    palpiteFora
                }
            });
            res.json({ prediction });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Erro ao salvar palpite' });
        }
    }
    static async getMyPredictions(req, res) {
        try {
            const userId = req.userId;
            const predictions = await prisma_1.prisma.prediction.findMany({
                where: { userId },
                include: { game: true }
            });
            res.json({ predictions });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Erro ao listar palpites' });
        }
    }
}
exports.PredictionController = PredictionController;
