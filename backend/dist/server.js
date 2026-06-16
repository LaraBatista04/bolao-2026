"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const auth_routes_1 = require("./routes/auth.routes");
const game_routes_1 = require("./routes/game.routes");
const prediction_routes_1 = require("./routes/prediction.routes");
const ranking_routes_1 = require("./routes/ranking.routes");
const sync_job_1 = require("./jobs/sync.job");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Iniciar rotinas em background
(0, sync_job_1.startCronJobs)();
// Rotas
app.use('/auth', auth_routes_1.authRoutes);
app.use('/games', game_routes_1.gameRoutes);
app.use('/predictions', prediction_routes_1.predictionRoutes);
app.use('/ranking', ranking_routes_1.rankingRoutes);
const PORT = process.env.PORT || 3333;
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
});
