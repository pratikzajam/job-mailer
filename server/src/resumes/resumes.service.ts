import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { Resume } from './entities/resume.entity';

@Injectable()
export class ResumesService {
  constructor(
    @InjectRepository(Resume)
    private readonly resumesRepository: Repository<Resume>,
  ) {}

  async findAll(userId: string): Promise<Resume[]> {
    return this.resumesRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Resume> {
    const resume = await this.resumesRepository.findOne({ where: { id, userId } });
    if (!resume) {
      throw new NotFoundException(`Resume with ID ${id} not found`);
    }
    return resume;
  }

  async upload(userId: string, file: Express.Multer.File, name: string): Promise<Resume> {
    const count = await this.resumesRepository.count({ where: { userId } });
    const isDefault = count === 0; // Make first uploaded resume default automatically

    const resume = this.resumesRepository.create({
      userId,
      name: name || file.originalname.replace(/\.[^/.]+$/, ''),
      originalName: file.originalname,
      filePath: file.path,
      fileSize: file.size,
      isDefault,
    });

    return this.resumesRepository.save(resume);
  }

  async remove(id: string, userId: string): Promise<{ success: boolean }> {
    const resume = await this.findOne(id, userId);

    // Remove file from disk
    try {
      if (fs.existsSync(resume.filePath)) {
        await fs.promises.unlink(resume.filePath);
      }
    } catch (err) {
      console.error(`Failed to delete file from disk: ${resume.filePath}`, err);
    }

    await this.resumesRepository.remove(resume);
    return { success: true };
  }

  async setDefault(id: string, userId: string): Promise<Resume> {
    await this.findOne(id, userId); // Ensure it exists

    await this.resumesRepository
      .createQueryBuilder()
      .update(Resume)
      .set({ isDefault: false })
      .where('userId = :userId', { userId })
      .execute();

    await this.resumesRepository.update({ id, userId }, { isDefault: true });

    return this.findOne(id, userId);
  }

  async getFilePath(id: string, userId: string): Promise<{ filePath: string; originalName: string }> {
    const resume = await this.findOne(id, userId);
    return {
      filePath: path.resolve(resume.filePath),
      originalName: resume.originalName,
    };
  }
}
