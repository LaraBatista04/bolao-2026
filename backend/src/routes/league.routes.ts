import { Router } from 'express';
import { LeagueController } from '../controllers/league.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

export const leagueRoutes = Router();

leagueRoutes.use(authMiddleware);

leagueRoutes.post('/', LeagueController.createLeague);
leagueRoutes.post('/join', LeagueController.joinLeague);
leagueRoutes.get('/my', LeagueController.getMyLeagues);
leagueRoutes.get('/:id/ranking', LeagueController.getLeagueRanking);
