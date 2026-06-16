import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';

describe('Predictions API (Caixa Preta)', () => {
  const testUser = {
    nome: 'Teste de Caixa Preta Predictions',
    email: 'caixapred@teste.com',
    senha: 'senhaforte123'
  };
  let token: string;
  let testGameId: number;

  beforeAll(async () => {
    // Garante ambiente limpo
    await prisma.prediction.deleteMany({ where: { user: { email: testUser.email } } });
    await prisma.user.deleteMany({ where: { email: testUser.email } });

    // Cria usuário e faz login
    await request(app).post('/auth/register').send(testUser);
    const loginResponse = await request(app).post('/auth/login').send({ email: testUser.email, senha: testUser.senha });
    token = loginResponse.body.token;

    // Pega o primeiro jogo válido da base no futuro para poder palpitar
    const game = await prisma.game.findFirst({
      where: { dataJogo: { gt: new Date(Date.now() + 10 * 60000) } }
    });
    
    if (game) {
      testGameId = game.id;
    } else {
      // Cria um jogo dummy no futuro
      const dummyGame = await prisma.game.create({
        data: {
          fixtureId: 999999,
          timeCasa: 'Brasil',
          timeFora: 'Argentina',
          status: 'TIMED',
          dataJogo: new Date(Date.now() + 86400000) // Amanhã
        }
      });
      testGameId = dummyGame.id;
    }
  });

  afterAll(async () => {
    // Limpa a sujeira gerada em cascata (palpites -> user -> dummy games)
    await prisma.prediction.deleteMany({ where: { user: { email: testUser.email } } });
    await prisma.user.deleteMany({ where: { email: testUser.email } });
    await prisma.game.deleteMany({ where: { fixtureId: 999999 } });
  });

  it('deve registrar um novo palpite para um jogo', async () => {
    const response = await request(app)
      .post('/predictions')
      .set('Authorization', `Bearer ${token}`)
      .send({ gameId: testGameId, palpiteCasa: 2, palpiteFora: 1 });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('prediction');
    expect(response.body.prediction).toHaveProperty('palpiteCasa', 2);
    expect(response.body.prediction).toHaveProperty('palpiteFora', 1);
  });

  it('não deve permitir atualizar um palpite passando string (erro de validação do controller)', async () => {
    const response = await request(app)
      .post('/predictions')
      .set('Authorization', `Bearer ${token}`)
      .send({ gameId: testGameId, palpiteCasa: 'dois', palpiteFora: 1 });

    expect(response.status).toBe(400);
  });

  it('deve listar os palpites do usuário logado', async () => {
    const response = await request(app)
      .get('/predictions/my')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.predictions)).toBe(true);
    expect(response.body.predictions.length).toBeGreaterThanOrEqual(1);
    expect(response.body.predictions[0]).toHaveProperty('gameId', testGameId);
  });
});
