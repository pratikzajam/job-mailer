import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Template } from './entities/template.entity';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';

@Injectable()
export class TemplatesService {
  constructor(
    @InjectRepository(Template)
    private readonly templatesRepository: Repository<Template>,
  ) {}

  async findAll(userId: string): Promise<Template[]> {
    return this.templatesRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Template> {
    const template = await this.templatesRepository.findOne({ where: { id, userId } });
    if (!template) {
      throw new NotFoundException(`Template with ID ${id} not found`);
    }
    return template;
  }

  async create(userId: string, dto: CreateTemplateDto): Promise<Template> {
    const count = await this.templatesRepository.count({ where: { userId } });
    const isDefault = count === 0; // Make first template default automatically

    const template = this.templatesRepository.create({
      ...dto,
      userId,
      isDefault,
    });
    return this.templatesRepository.save(template);
  }

  async update(id: string, userId: string, dto: UpdateTemplateDto): Promise<Template> {
    const template = await this.findOne(id, userId);
    const updated = this.templatesRepository.merge(template, dto);
    return this.templatesRepository.save(updated);
  }

  async remove(id: string, userId: string): Promise<{ success: boolean }> {
    const template = await this.findOne(id, userId);
    await this.templatesRepository.remove(template);
    return { success: true };
  }

  async setDefault(id: string, userId: string): Promise<Template> {
    await this.findOne(id, userId); // Ensure it exists

    await this.templatesRepository
      .createQueryBuilder()
      .update(Template)
      .set({ isDefault: false })
      .where('userId = :userId', { userId })
      .execute();

    await this.templatesRepository.update({ id, userId }, { isDefault: true });

    return this.findOne(id, userId);
  }
}
