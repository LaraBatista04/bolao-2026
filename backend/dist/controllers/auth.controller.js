"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../prisma");
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-bolao-2026';
class AuthController {
    static async register(req, res) {
        try {
            const { nome, email, senha } = req.body;
            if (!nome || !email || !senha) {
                res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
                return;
            }
            const existingUser = await prisma_1.prisma.user.findUnique({ where: { email } });
            if (existingUser) {
                res.status(400).json({ error: 'E-mail já cadastrado' });
                return;
            }
            const hashedPassword = await bcrypt_1.default.hash(senha, 10);
            const user = await prisma_1.prisma.user.create({
                data: {
                    nome,
                    email,
                    senha: hashedPassword,
                },
            });
            const token = jsonwebtoken_1.default.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
            res.status(201).json({
                user: { id: user.id, nome: user.nome, email: user.email },
                token,
            });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Erro ao registrar usuário' });
        }
    }
    static async login(req, res) {
        try {
            const { email, senha } = req.body;
            if (!email || !senha) {
                res.status(400).json({ error: 'Email e senha são obrigatórios' });
                return;
            }
            const user = await prisma_1.prisma.user.findUnique({ where: { email } });
            if (!user) {
                res.status(401).json({ error: 'Credenciais inválidas' });
                return;
            }
            const isPasswordValid = await bcrypt_1.default.compare(senha, user.senha);
            if (!isPasswordValid) {
                res.status(401).json({ error: 'Credenciais inválidas' });
                return;
            }
            const token = jsonwebtoken_1.default.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
            res.json({
                user: { id: user.id, nome: user.nome, email: user.email },
                token,
            });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Erro ao fazer login' });
        }
    }
    static async me(req, res) {
        try {
            // O ID do usuário virá do middleware de autenticação
            const userId = req.userId;
            const user = await prisma_1.prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, nome: true, email: true },
            });
            if (!user) {
                res.status(404).json({ error: 'Usuário não encontrado' });
                return;
            }
            res.json({ user });
        }
        catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Erro ao buscar perfil' });
        }
    }
}
exports.AuthController = AuthController;
