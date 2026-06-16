import cron from 'node-cron';
import { FootballService } from '../services/football.service';

export function startCronJobs() {
  // Executa a cada 30 minutos
  cron.schedule('*/30 * * * *', async () => {
    console.log(`[Cron] Iniciando rotina de sincronização... (${new Date().toISOString()})`);
    await FootballService.syncMatches();
  });

  console.log('⏰ Cron jobs configurados (Update a cada 30 min)');
}
