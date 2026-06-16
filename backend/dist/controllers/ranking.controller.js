"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RankingController = void 0;
const prisma_1 = require("../prisma");
class RankingController {
    static async getRanking(req, res) {
        try {
            // Agrupa pontuação por usuário
            const rankingData = await prisma_1.prisma.prediction.groupBy({
                by: ['userId'],
                _sum: {
                    pontos: true,
                },
                orderBy: {
                    _sum: {
                        pontos: 'desc'
                    }
                }
            });
            // Busca os nomes dos usuários para montar a resposta
            const userIds = rankingData.map((r) => r.userId);
            const users = await prisma_1.prisma.user.findMany({
                where: { id: { in: userIds } },
                select: { id: true, nome: true }
            });
            const ranking = rankingData.map((data, index) => {
                const user = users.find((u) => u.id === data.userId);
                return {
                    posicao: index + 1,
                    nome: user?.nome || 'Desconhecido',
                    pontos: data._sum.pontos || 0
                };
            });
            res.json({ ranking });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Erro ao carregar ranking' });
        }
    }
}
exports.RankingController = RankingController;
