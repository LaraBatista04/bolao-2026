import { Router } from 'express';
import { GameController } from '../controllers/game.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const gameRoutes = Router();

gameRoutes.post('/sync', authMiddleware, GameController.syncGames);
gameRoutes.get('/', authMiddleware, GameController.listGames);
gameRoutes.get('/:id', authMiddleware, GameController.getGameById);

export { gameRoutes };
