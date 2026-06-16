import { Request, Response } from 'express';
import { prisma } from '../prisma';

import { FootballService } from '../services/football.service';

export class GameController {
  static async syncGames(req: Request, res: Response): Promise<void> {
    try {
      await FootballService.syncMatches();
      res.json({ message: 'Sincronização iniciada/concluída' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao sincronizar jogos' });
    }
  }

  static async listGames(req: Request, res: Response): Promise<void> {
    try {
      const games = await prisma.game.findMany({
        orderBy: { dataJogo: 'asc' },
      });
      res.json({ games });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao listar jogos' });
    }
  }

  static async getGameById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const game = await prisma.game.findUnique({
        where: { id: Number(id) }
      });

      if (!game) {
        res.status(404).json({ error: 'Jogo não encontrado' });
        return;
      }

      res.json({ game });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao buscar jogo' });
    }
  }
}
