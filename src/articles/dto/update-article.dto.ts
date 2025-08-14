import { PartialType } from '@nestjs/mapped-types';
import { CreateArticleDto } from './create-article.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class UpdateArticleDto extends PartialType(CreateArticleDto) {
  @ApiProperty({ example: 'Title', description: 'Article title' })
  @IsString({ message: 'It should be a string' })
  readonly title: string;

  @ApiProperty({ example: 'text', description: 'Article text' })
  @IsString({ message: 'It should be a string' })
  readonly text: string;

  @ApiProperty({ example: 'description', description: 'Article description' })
  @IsString({ message: 'It should be a string' })
  readonly description: string;
}
