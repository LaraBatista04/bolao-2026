import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';

describe('Auth API (Caixa Preta)', () => {
  const testUser = {
    nome: 'Teste de Caixa Preta',
    email: 'caixapreta@teste.com',
    senha: 'senhaforte123'
  };

  // Limpa o usuário caso ele exista (se algum teste anterior falhou)
  beforeAll(async () => {
    await prisma.user.deleteMany({ where: { email: testUser.email } });
  });

  // Limpa o usuário após os testes
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: testUser.email } });
  });

  it('deve registrar um novo usuário com sucesso', async () => {
    const response = await request(app)
      .post('/auth/register')
      .send(testUser);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('token');
    expect(response.body).toHaveProperty('user');
    expect(response.body.user.email).toBe(testUser.email);
  });

  it('não deve permitir registro com email duplicado', async () => {
    const response = await request(app)
      .post('/auth/register')
      .send(testUser);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toContain('E-mail já cadastrado');
  });

  it('deve realizar login com sucesso e retornar o JWT', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ email: testUser.email, senha: testUser.senha });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
    expect(response.body).toHaveProperty('user');
    expect(response.body.user.email).toBe(testUser.email);
  });

  it('não deve realizar login com senha incorreta', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ email: testUser.email, senha: 'senhaincorreta' });

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toBe('Credenciais inválidas');
  });
});
