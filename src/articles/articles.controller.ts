import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { UpdateArticleDto } from './dto/update-article.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { RequestWithUser } from '../auth/interfaces/request-with-user.interface';
import { Public } from '../common/decorators/public.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ArticleFilterDto } from './dto/article-filter.dto';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create article' })
  @UseGuards(JwtAuthGuard)
  @Post('/create')
  create(@Body() dto: CreateArticleDto, @Req() req: RequestWithUser) {
    return this.articlesService.create(dto, req.user.id);
  }

  @ApiOperation({ summary: 'Get all article' })
  @Public()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        items: [
          {
            id: 1,
            title: 'Title',
            text: 'text',
            description: 'description',
            createdAt: '2025-08-13T12:26:14.902Z',
            updatedAt: '2025-08-13T12:26:14.902Z',
          },
        ],
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      },
    },
  })
  @Get('/getAll')
  getAll(
    @Query() pagination: PaginationDto,
    @Query() filters: ArticleFilterDto,
  ) {
    return this.articlesService.getAll(pagination, filters);
  }

  @ApiOperation({ summary: 'Get one article' })
  @Public()
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        article: [
          {
            id: 1,
            title: 'Title',
            text: 'text',
            description: 'description',
            createdAt: '2025-08-13T12:26:14.902Z',
            updatedAt: '2025-08-13T12:26:14.902Z',
          },
        ],
      },
    },
  })
  @Get('/getOne/:id')
  getOne(@Param('id') id: number) {
    return this.articlesService.getOne(+id);
  }

  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update article' })
  @UseGuards(JwtAuthGuard)
  @Put('/update/:id')
  update(@Param('id') id: number, @Body() dto: UpdateArticleDto) {
    return this.articlesService.update(+id, dto);
  }

  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Delete article' })
  @UseGuards(JwtAuthGuard)
  @Delete('/delete/:id')
  delete(@Param('id') id: number) {
    return this.articlesService.delete(+id);
  }
}
