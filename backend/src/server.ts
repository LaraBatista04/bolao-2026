import 'dotenv/config';
import { app } from './app';
import { startCronJobs } from './jobs/sync.job';

// Iniciar rotinas em background
startCronJobs();

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});
