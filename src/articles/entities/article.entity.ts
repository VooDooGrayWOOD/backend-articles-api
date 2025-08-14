import { ApiProperty } from '@nestjs/swagger';
import {
  BaseEntity,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';

@Entity({ name: 'article' })
export class ArticleEntity extends BaseEntity {
  @ApiProperty({ example: '1', description: 'Unique ID' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Title', description: 'Article title' })
  @Column({ unique: true })
  title: string;

  @ApiProperty({ example: 'Text', description: 'Article text' })
  @Column()
  text: string;

  @ApiProperty({ example: 'Description', description: 'Article description' })
  @Column({ nullable: true })
  description: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ApiProperty({ example: '1', description: 'Author' })
  @Column({ name: 'user_id' })
  userId: number;
}
