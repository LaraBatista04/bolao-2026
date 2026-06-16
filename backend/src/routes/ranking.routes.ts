import { Router } from 'express';
import { RankingController } from '../controllers/ranking.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const rankingRoutes = Router();

rankingRoutes.get('/', authMiddleware, RankingController.getRanking);

export { rankingRoutes };
