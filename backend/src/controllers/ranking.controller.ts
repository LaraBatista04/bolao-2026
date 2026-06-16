import { Request, Response } from 'express';
import { prisma } from '../prisma';

export class RankingController {
  static async getRanking(req: Request, res: Response): Promise<void> {
    try {
      // Agrupa pontuação por usuário
      const rankingData = await prisma.prediction.groupBy({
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
      const userIds = rankingData.map((r: { userId: number }) => r.userId);
      const users = await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, nome: true }
      });

      const ranking = rankingData.map((data: { userId: number, _sum: { pontos: number | null } }, index: number) => {
        const user = users.find((u: { id: number }) => u.id === data.userId);
        return {
          posicao: index + 1,
          nome: user?.nome || 'Desconhecido',
          pontos: data._sum.pontos || 0
        };
      });

      res.json({ ranking });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao carregar ranking' });
    }
  }
}
