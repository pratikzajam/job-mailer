import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Settings } from './entities/settings.entity';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Settings)
    private readonly settingsRepository: Repository<Settings>,
  ) {}

  async getSettings(userId: string): Promise<Settings> {
    let settings = await this.settingsRepository.findOne({ where: { userId } });
    if (!settings) {
      settings = this.settingsRepository.create({
        userId,
        emailDelay: 7,
        senderName: 'Pratik Zajam',
      });
      settings = await this.settingsRepository.save(settings);
    }
    return settings;
  }

  async updateSettings(userId: string, dto: UpdateSettingsDto): Promise<Settings> {
    const settings = await this.getSettings(userId);
    const updated = this.settingsRepository.merge(settings, dto);
    return this.settingsRepository.save(updated);
  }
}
