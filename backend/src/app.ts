import express from 'express';
import cors from 'cors';
import { authRoutes } from './routes/auth.routes';
import { gameRoutes } from './routes/game.routes';
import { predictionRoutes } from './routes/prediction.routes';
import { rankingRoutes } from './routes/ranking.routes';
import { leagueRoutes } from './routes/league.routes';

const app = express();

app.use(cors());
app.use(express.json());

// Rota raiz para teste
app.get('/', (req, res) => {
  res.json({ message: 'API do Bolão está rodando na nuvem! 🚀' });
});

// Rotas
app.use('/auth', authRoutes);
app.use('/games', gameRoutes);
app.use('/predictions', predictionRoutes);
app.use('/ranking', rankingRoutes);
app.use('/leagues', leagueRoutes);

export { app };
