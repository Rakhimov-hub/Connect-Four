import { Injectable, OnModuleInit, Logger, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);
  private supabase: SupabaseClient | null = null;
  private memoryUsers: Record<string, any> = {}; // Хранилище в оперативной памяти (fallback)

  onModuleInit() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;

    if (supabaseUrl && supabaseKey) {
      try {
        this.supabase = createClient(supabaseUrl, supabaseKey);
        this.logger.log('Successfully connected to Supabase Database!');
      } catch (err) {
        this.logger.warn('⚠️ WARNING: Could not connect to Supabase database. Using memory fallback.');
        this.supabase = null;
      }
    } else {
      this.logger.warn('⚠️ WARNING: SUPABASE_URL or SUPABASE_KEY environment variables are missing. Using temporary in-memory database fallback.');
    }
  }

  isDatabaseConnected(): boolean {
    return this.supabase !== null;
  }

  async register(body: any) {
    const { username, password, city } = body;
    if (!username || !password || !city) {
      throw new BadRequestException('Все поля обязательны к заполнению');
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
        // Проверяем, существует ли имя пользователя
        const { data: existingUsers, error: selectError } = await this.supabase
          .from('users')
          .select('id')
          .eq('username', username);

        if (selectError) throw selectError;

        if (existingUsers && existingUsers.length > 0) {
          throw new BadRequestException('Имя пользователя уже занято');
        }

        // Вставляем нового пользователя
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

        if (insertError) throw insertError;

        return { success: true, user: defaultProfile };
      } catch (e) {
        this.logger.error('Supabase Registration Error:', e);
        throw new InternalServerErrorException(e.message || 'Ошибка базы данных');
      }
    } else {
      // Локальное in-memory хранилище
      const lowercaseUsername = username.toLowerCase();
      if (this.memoryUsers[lowercaseUsername]) {
        throw new BadRequestException('Имя пользователя уже занято (В памяти)');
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

  async login(body: any) {
    const { username, password } = body;
    if (!username || !password) {
      throw new BadRequestException('Введите имя пользователя и пароль');
    }

    if (this.supabase) {
      try {
        const { data: users, error } = await this.supabase
          .from('users')
          .select('*')
          .eq('username', username);

        if (error) throw error;

        if (!users || users.length === 0) {
          throw new BadRequestException('Пользователь не найден');
        }

        const userRow = users[0];
        if (userRow.password !== password) {
          throw new BadRequestException('Неверный пароль');
        }

        let unlockedSkins = ['classic'];
        if (userRow.unlockedSkins) {
          unlockedSkins = Array.isArray(userRow.unlockedSkins) 
            ? userRow.unlockedSkins 
            : JSON.parse(userRow.unlockedSkins as string);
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
      } catch (e) {
        this.logger.error('Supabase Login Error:', e);
        throw new InternalServerErrorException(e.message || 'Ошибка базы данных');
      }
    } else {
      const user = this.memoryUsers[username.toLowerCase()];
      if (!user) {
        throw new BadRequestException('Пользователь не найден в памяти');
      }

      if (user.password !== password) {
        throw new BadRequestException('Неверный пароль');
      }

      return { success: true, user: user.profile };
    }
  }

  async saveProfile(body: any) {
    const { username, coins, mmr, skin, unlockedSkins } = body;
    if (!username) {
      throw new BadRequestException('Missing username');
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

        if (error) throw error;
        return { success: true };
      } catch (e) {
        this.logger.error('Supabase Save Profile Error:', e);
        throw new InternalServerErrorException('DB Save Error');
      }
    } else {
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
      throw new BadRequestException('User not found in memory');
    }
  }
}
