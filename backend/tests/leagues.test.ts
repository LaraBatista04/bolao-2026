import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';

describe('Leagues API (Caixa Preta)', () => {
  const user1 = { nome: 'Owner', email: 'owner@league.com', senha: '123' };
  const user2 = { nome: 'Member', email: 'member@league.com', senha: '123' };
  let token1: string;
  let token2: string;
  let inviteCode: string;
  let leagueId: number;

  beforeAll(async () => {
    // Limpa base
    await prisma.league.deleteMany({ where: { nome: 'Liga de Teste' } });
    await prisma.user.deleteMany({ where: { email: { in: [user1.email, user2.email] } } });

    // Registra e loga usuário 1
    await request(app).post('/auth/register').send(user1);
    const res1 = await request(app).post('/auth/login').send({ email: user1.email, senha: user1.senha });
    token1 = res1.body.token;

    // Registra e loga usuário 2
    await request(app).post('/auth/register').send(user2);
    const res2 = await request(app).post('/auth/login').send({ email: user2.email, senha: user2.senha });
    token2 = res2.body.token;
  });

  afterAll(async () => {
    // Limpa sujeira gerada
    await prisma.league.deleteMany({ where: { nome: 'Liga de Teste' } });
    await prisma.user.deleteMany({ where: { email: { in: [user1.email, user2.email] } } });
  });

  it('deve criar uma nova liga e gerar o código de convite', async () => {
    const res = await request(app)
      .post('/leagues')
      .set('Authorization', `Bearer ${token1}`)
      .send({ nome: 'Liga de Teste' });

    expect(res.status).toBe(201);
    expect(res.body.league).toHaveProperty('codigo');
    expect(res.body.league.nome).toBe('Liga de Teste');
    inviteCode = res.body.league.codigo;
    leagueId = res.body.league.id;
  });

  it('o dono da liga deve aparecer na listagem getMyLeagues', async () => {
    const res = await request(app)
      .get('/leagues/my')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.leagues).toHaveLength(1);
    expect(res.body.leagues[0].codigo).toBe(inviteCode);
    expect(res.body.leagues[0]._count.members).toBe(1);
  });

  it('deve permitir que outro usuário entre na liga pelo código', async () => {
    const res = await request(app)
      .post('/leagues/join')
      .set('Authorization', `Bearer ${token2}`)
      .send({ codigo: inviteCode });

    expect(res.status).toBe(200);
    expect(res.body.message).toContain('sucesso');
  });

  it('não deve permitir entrar na mesma liga duas vezes', async () => {
    const res = await request(app)
      .post('/leagues/join')
      .set('Authorization', `Bearer ${token2}`)
      .send({ codigo: inviteCode });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('já faz parte');
  });

  it('deve retornar o ranking da liga corretamente (ambos com 0 pontos)', async () => {
    const res = await request(app)
      .get(`/leagues/${leagueId}/ranking`)
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.ranking).toHaveLength(2);
    expect(res.body.ranking[0].pontos).toBe(0);
  });
});
