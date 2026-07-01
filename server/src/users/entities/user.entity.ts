import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Recruiter } from '../../recruiters/entities/recruiter.entity';
import { Template } from '../../templates/entities/template.entity';
import { Resume } from '../../resumes/entities/resume.entity';
import { SentEmail } from '../../emails/entities/sent-email.entity';
import { Settings } from '../../settings/entities/settings.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  googleId: string;

  @Column({ type: 'text', nullable: true })
  accessToken: string | null;

  @Column({ type: 'text', nullable: true })
  refreshToken: string | null;

  @Column({ type: 'varchar', nullable: true })
  picture: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Recruiter, (recruiter) => recruiter.user)
  recruiters: Recruiter[];

  @OneToMany(() => Template, (template) => template.user)
  templates: Template[];

  @OneToMany(() => Resume, (resume) => resume.user)
  resumes: Resume[];

  @OneToMany(() => SentEmail, (sentEmail) => sentEmail.user)
  sentEmails: SentEmail[];

  @OneToOne(() => Settings, (settings) => settings.user)
  settings: Settings;
}
