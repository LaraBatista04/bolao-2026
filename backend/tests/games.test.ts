import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';

describe('Games API (Caixa Preta)', () => {
  const testUser = {
    nome: 'Teste de Caixa Preta Games',
    email: 'caixagames@teste.com',
    senha: 'senhaforte123'
  };
  let token: string;

  beforeAll(async () => {
    // Garante ambiente limpo
    await prisma.user.deleteMany({ where: { email: testUser.email } });

    // Cria usuário e faz login para obter o token JWT
    await request(app).post('/auth/register').send(testUser);
    const loginResponse = await request(app).post('/auth/login').send({ email: testUser.email, senha: testUser.senha });
    token = loginResponse.body.token;
  });

  afterAll(async () => {
    // Limpa a sujeira
    await prisma.user.deleteMany({ where: { email: testUser.email } });
  });

  it('não deve listar jogos sem token JWT', async () => {
    const response = await request(app).get('/games');
    expect(response.status).toBe(401);
  });

  it('deve listar os jogos com sucesso usando o token', async () => {
    const response = await request(app)
      .get('/games')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.games)).toBe(true);
  });
});
