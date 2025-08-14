import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateArticleDto } from './dto/create-article.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ArticleEntity } from './entities/article.entity';
import { Repository } from 'typeorm';
import { UpdateArticleDto } from './dto/update-article.dto';
import { UserEntity } from '../users/entities/user.entity';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ArticleFilterDto } from './dto/article-filter.dto';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(ArticleEntity)
    private articleRepository: Repository<ArticleEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private redisService: RedisService,
  ) {}

  private getCacheKey(method: string, params: Record<string, any>): string {
    return `articles:${method}:${JSON.stringify(params)}`;
  }

  async create(dto: CreateArticleDto, userId: number) {
    const existingArticle = await this.articleRepository.findOne({
      where: { title: dto.title },
    });

    if (existingArticle) {
      throw new ConflictException('An article with this title already exists.');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const article = this.articleRepository.create({
      ...dto,
      userId,
    });

    await this.invalidateCache();

    return await this.articleRepository.save(article);
  }

  async getAll(pagination: PaginationDto, filters: ArticleFilterDto) {
    const cacheKey = this.getCacheKey('getAll', { pagination, filters });
    const cached = await this.redisService.get<any>(cacheKey);

    if (cached) {
      console.debug(`Cache hit for ${cacheKey}`);
      return cached;
    }
    const { page, limit } = pagination;
    const { userId, dateFrom, dateTo } = filters;

    const query = this.articleRepository.createQueryBuilder('article');

    // Фильтр по пользователю
    if (userId) {
      query.andWhere('article.userId = :userId', { userId });
    }

    // Фильтр по дате
    if (dateFrom) {
      query.andWhere('article.createdAt >= :dateFrom', {
        dateFrom: new Date(dateFrom),
      });
    }

    if (dateTo) {
      query.andWhere('article.createdAt <= :dateTo', {
        dateTo: new Date(dateTo),
      });
    }

    const [items, total] = await query
      .orderBy('article.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    await this.redisService.set(cacheKey, items, 7200);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getOne(id: number) {
    const cacheKey = this.getCacheKey('getOne', { id });
    const cached = await this.redisService.get<ArticleEntity>(cacheKey);

    if (cached) {
      console.debug(`Cache hit for ${cacheKey}`);
      return cached;
    }

    const article = await this.articleRepository.findOne({ where: { id } });
    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    await this.redisService.set(cacheKey, article, 3600);
    return article;
  }

  async update(id: number, updateArticleDto: UpdateArticleDto) {
    const article = await this.articleRepository.findOne({ where: { id } });
    if (!article)
      throw new NotFoundException(`Article with ID ${id} not found`);

    await this.redisService.del(this.getCacheKey('getOne', { id }));
    await this.invalidateCache();

    Object.assign(article, updateArticleDto);
    return await this.articleRepository.save(article);
  }

  async delete(id: number) {
    const deleteResult = await this.articleRepository.delete(id);

    if (deleteResult.affected === 0) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    await this.redisService.del(this.getCacheKey('getOne', { id }));
    await this.invalidateCache();

    return { status: 'success' };
  }

  private async invalidateCache(): Promise<void> {
    try {
      await this.redisService.delByPattern('articles:getAll:*');
      console.log('Cache invalidated for all article lists');
    } catch (error) {
      console.error('Failed to invalidate cache', error.stack);
    }
  }
}
