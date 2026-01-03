"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = exports.register = void 0;
const client_1 = __importDefault(require("../prisma/client"));
const hash_1 = require("../utils/hash");
const jwt_1 = require("../utils/jwt");
const register = async (req, res) => {
    try {
        const { email, password, fullName, companyName } = req.body;
        if (!email || !password || !fullName || !companyName) {
            res.status(400).json({ error: 'All fields are required' });
            return;
        }
        // Check if user exists
        const existing = await client_1.default.user.findUnique({ where: { email } });
        if (existing) {
            res.status(400).json({ error: 'User already exists' });
            return;
        }
        const passwordHash = await (0, hash_1.hashPassword)(password);
        const user = await client_1.default.user.create({
            data: {
                email,
                passwordHash,
                fullName,
                companyName
            }
        });
        const token = (0, jwt_1.generateToken)({ id: user.id, email: user.email });
        res.status(201).json({ user: { id: user.id, email: user.email, fullName: user.fullName, companyName: user.companyName }, token });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await client_1.default.user.findUnique({ where: { email } });
        if (!user) {
            res.status(400).json({ error: 'Invalid credentials' });
            return;
        }
        const isValid = await (0, hash_1.comparePassword)(password, user.passwordHash);
        if (!isValid) {
            res.status(400).json({ error: 'Invalid credentials' });
            return;
        }
        const token = (0, jwt_1.generateToken)({ id: user.id, email: user.email });
        res.json({ user: { id: user.id, email: user.email, fullName: user.fullName, companyName: user.companyName }, token });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
};
exports.login = login;
