import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateArticleDto {
  @ApiProperty({ example: 'Title', description: 'Article title' })
  @IsString({ message: 'It should be a string' })
  @IsNotEmpty()
  readonly title: string;

  @ApiProperty({ example: 'text', description: 'Article text' })
  @IsString({ message: 'It should be a string' })
  @IsNotEmpty()
  readonly text: string;

  @ApiProperty({ example: 'description', description: 'Article description' })
  @IsString({ message: 'It should be a string' })
  readonly description: string;
}
