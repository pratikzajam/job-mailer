import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { googleId } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.usersRepository.create(userData);
    return this.usersRepository.save(user);
  }

  async updateTokens(
    userId: string,
    updateData: {
      accessToken?: string | null;
      refreshToken?: string | null;
      name?: string;
      picture?: string | null;
    },
  ): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    if (updateData.accessToken !== undefined) {
      user.accessToken = updateData.accessToken;
    }
    if (updateData.refreshToken !== undefined && updateData.refreshToken !== null) {
      user.refreshToken = updateData.refreshToken;
    }
    if (updateData.name !== undefined) {
      user.name = updateData.name;
    }
    if (updateData.picture !== undefined) {
      user.picture = updateData.picture;
    }

    return this.usersRepository.save(user);
  }
}
