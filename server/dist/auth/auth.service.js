"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const supabase_js_1 = require("@supabase/supabase-js");
let AuthService = AuthService_1 = class AuthService {
    constructor() {
        this.logger = new common_1.Logger(AuthService_1.name);
        this.supabase = null;
        this.memoryUsers = {};
    }
    onModuleInit() {
        const supabaseUrl = process.env.SUPABASE_URL;
        const supabaseKey = process.env.SUPABASE_KEY;
        if (supabaseUrl && supabaseKey) {
            try {
                this.supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseKey);
                this.logger.log('Successfully connected to Supabase Database!');
            }
            catch (err) {
                this.logger.warn('⚠️ WARNING: Could not connect to Supabase database. Using memory fallback.');
                this.supabase = null;
            }
        }
        else {
            this.logger.warn('⚠️ WARNING: SUPABASE_URL or SUPABASE_KEY environment variables are missing. Using temporary in-memory database fallback.');
        }
    }
    isDatabaseConnected() {
        return this.supabase !== null;
    }
    async register(body) {
        const { username, password, city } = body;
        if (!username || !password || !city) {
            throw new common_1.BadRequestException('Все поля обязательны к заполнению');
        }
        const defaultProfile = {
            name: username,
            skin: 'classic',
            city: city,
            coins: 200,
            mmr: 1000,
            unlockedSkins: ['classic']
        };
        if (this.supabase) {
            try {
                const { data: existingUsers, error: selectError } = await this.supabase
                    .from('users')
                    .select('id')
                    .eq('username', username);
                if (selectError)
                    throw selectError;
                if (existingUsers && existingUsers.length > 0) {
                    throw new common_1.BadRequestException('Имя пользователя уже занято');
                }
                const { error: insertError } = await this.supabase
                    .from('users')
                    .insert([
                    {
                        username,
                        password,
                        city,
                        mmr: 1000,
                        coins: 200,
                        skin: 'classic',
                        unlockedSkins: ['classic']
                    }
                ]);
                if (insertError)
                    throw insertError;
                return { success: true, user: defaultProfile };
            }
            catch (e) {
                this.logger.error('Supabase Registration Error:', e);
                throw new common_1.InternalServerErrorException(e.message || 'Ошибка базы данных');
            }
        }
        else {
            const lowercaseUsername = username.toLowerCase();
            if (this.memoryUsers[lowercaseUsername]) {
                throw new common_1.BadRequestException('Имя пользователя уже занято (В памяти)');
            }
            this.memoryUsers[lowercaseUsername] = {
                password,
                profile: defaultProfile
            };
            return {
                success: true,
                user: defaultProfile,
                note: 'Сохранено во временной памяти (Supabase выключен)'
            };
        }
    }
    async login(body) {
        const { username, password } = body;
        if (!username || !password) {
            throw new common_1.BadRequestException('Введите имя пользователя и пароль');
        }
        if (this.supabase) {
            try {
                const { data: users, error } = await this.supabase
                    .from('users')
                    .select('*')
                    .eq('username', username);
                if (error)
                    throw error;
                if (!users || users.length === 0) {
                    throw new common_1.BadRequestException('Пользователь не найден');
                }
                const userRow = users[0];
                if (userRow.password !== password) {
                    throw new common_1.BadRequestException('Неверный пароль');
                }
                let unlockedSkins = ['classic'];
                if (userRow.unlockedSkins) {
                    unlockedSkins = Array.isArray(userRow.unlockedSkins)
                        ? userRow.unlockedSkins
                        : JSON.parse(userRow.unlockedSkins);
                }
                const profile = {
                    name: userRow.username,
                    skin: userRow.skin,
                    city: userRow.city,
                    coins: userRow.coins,
                    mmr: userRow.mmr,
                    unlockedSkins
                };
                return { success: true, user: profile };
            }
            catch (e) {
                this.logger.error('Supabase Login Error:', e);
                throw new common_1.InternalServerErrorException(e.message || 'Ошибка базы данных');
            }
        }
        else {
            const user = this.memoryUsers[username.toLowerCase()];
            if (!user) {
                throw new common_1.BadRequestException('Пользователь не найден в памяти');
            }
            if (user.password !== password) {
                throw new common_1.BadRequestException('Неверный пароль');
            }
            return { success: true, user: user.profile };
        }
    }
    async saveProfile(body) {
        const { username, coins, mmr, skin, unlockedSkins } = body;
        if (!username) {
            throw new common_1.BadRequestException('Missing username');
        }
        if (this.supabase) {
            try {
                const { error } = await this.supabase
                    .from('users')
                    .update({
                    coins,
                    mmr,
                    skin,
                    unlockedSkins: Array.isArray(unlockedSkins) ? unlockedSkins : JSON.parse(unlockedSkins)
                })
                    .eq('username', username);
                if (error)
                    throw error;
                return { success: true };
            }
            catch (e) {
                this.logger.error('Supabase Save Profile Error:', e);
                throw new common_1.InternalServerErrorException('DB Save Error');
            }
        }
        else {
            const user = this.memoryUsers[username.toLowerCase()];
            if (user) {
                user.profile = {
                    ...user.profile,
                    coins,
                    mmr,
                    skin,
                    unlockedSkins
                };
                return { success: true, note: 'Saved in memory' };
            }
            throw new common_1.BadRequestException('User not found in memory');
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)()
], AuthService);
//# sourceMappingURL=auth.service.js.map