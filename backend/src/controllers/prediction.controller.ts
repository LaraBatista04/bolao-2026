import { Request, Response } from 'express';
import { prisma } from '../prisma';

export class PredictionController {
  static async savePrediction(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { gameId, palpiteCasa, palpiteFora } = req.body;

      if (typeof palpiteCasa !== 'number' || typeof palpiteFora !== 'number') {
        res.status(400).json({ error: 'Palpites devem ser números' });
        return;
      }

      const game = await prisma.game.findUnique({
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
      const prediction = await prisma.prediction.upsert({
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
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao salvar palpite' });
    }
  }

  static async getMyPredictions(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;

      const predictions = await prisma.prediction.findMany({
        where: { userId },
        include: { game: true }
      });

      res.json({ predictions });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao listar palpites' });
    }
  }
}
