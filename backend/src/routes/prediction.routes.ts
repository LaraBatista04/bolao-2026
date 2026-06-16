import { Router } from 'express';
import { PredictionController } from '../controllers/prediction.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const predictionRoutes = Router();

predictionRoutes.post('/', authMiddleware, PredictionController.savePrediction);
predictionRoutes.get('/my', authMiddleware, PredictionController.getMyPredictions);

export { predictionRoutes };
