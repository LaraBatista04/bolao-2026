"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startCronJobs = startCronJobs;
const node_cron_1 = __importDefault(require("node-cron"));
const football_service_1 = require("../services/football.service");
function startCronJobs() {
    // Executa a cada 30 minutos
    node_cron_1.default.schedule('*/30 * * * *', async () => {
        console.log(`[Cron] Iniciando rotina de sincronização... (${new Date().toISOString()})`);
        await football_service_1.FootballService.syncMatches();
    });
    console.log('⏰ Cron jobs configurados (Update a cada 30 min)');
}
