import { Request, Response } from 'express';
import { prisma } from '../prisma';

function generateInviteCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export class LeagueController {
  static async createLeague(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { nome } = req.body;

      if (!nome) {
        res.status(400).json({ error: 'O nome do grupo é obrigatório' });
        return;
      }

      let codigo = generateInviteCode();
      while (await prisma.league.findUnique({ where: { codigo } })) {
        codigo = generateInviteCode();
      }

      const league = await prisma.league.create({
        data: {
          nome,
          codigo,
          ownerId: userId,
          members: {
            create: {
              userId: userId
            }
          }
        }
      });

      res.status(201).json({ league });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao criar grupo' });
    }
  }

  static async joinLeague(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { codigo } = req.body;

      if (!codigo) {
        res.status(400).json({ error: 'O código de convite é obrigatório' });
        return;
      }

      const league = await prisma.league.findUnique({
        where: { codigo: codigo.toUpperCase() },
        include: { members: true }
      });

      if (!league) {
        res.status(404).json({ error: 'Grupo não encontrado com esse código' });
        return;
      }

      const isMember = league.members.some(m => m.userId === userId);
      if (isMember) {
        res.status(400).json({ error: 'Você já faz parte deste grupo' });
        return;
      }

      await prisma.leagueMember.create({
        data: {
          leagueId: league.id,
          userId: userId
        }
      });

      res.json({ message: 'Você entrou no grupo com sucesso!', league });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao entrar no grupo' });
    }
  }

  static async getMyLeagues(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;

      const leagues = await prisma.league.findMany({
        where: {
          members: {
            some: { userId: userId }
          }
        },
        include: {
          _count: { select: { members: true } },
          owner: { select: { nome: true } }
        }
      });

      res.json({ leagues });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao listar grupos' });
    }
  }

  static async getLeagueRanking(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { id } = req.params;

      const league = await prisma.league.findUnique({
        where: { id: Number(id) },
        include: { members: { include: { user: true } } }
      });

      if (!league) {
        res.status(404).json({ error: 'Grupo não encontrado' });
        return;
      }

      const isMember = league.members.some(m => m.userId === userId);
      if (!isMember) {
        res.status(403).json({ error: 'Você não tem permissão para ver o ranking deste grupo' });
        return;
      }

      const memberIds = league.members.map(m => m.userId);

      const predictions = await prisma.prediction.groupBy({
        by: ['userId'],
        where: {
          userId: { in: memberIds }
        },
        _sum: {
          pontos: true
        }
      });

      let ranking = league.members.map(member => {
        const userPrediction = predictions.find(p => p.userId === member.userId);
        return {
          id: member.userId,
          nome: member.user.nome,
          pontos: userPrediction?._sum.pontos || 0
        };
      });

      ranking.sort((a, b) => b.pontos - a.pontos);

      const rankingWithPosition = ranking.map((r, index) => ({
        ...r,
        posicao: index + 1
      }));

      res.json({ league, ranking: rankingWithPosition });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao buscar ranking do grupo' });
    }
  }
}
