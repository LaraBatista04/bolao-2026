import 'dotenv/config';
import { prisma } from '../src/prisma';
import { afterAll } from 'vitest';

// Desconecta do Prisma globalmente após todos os testes
afterAll(async () => {
  await prisma.$disconnect();
});
