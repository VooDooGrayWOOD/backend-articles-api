import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ArticlesService } from './articles.service';
import { ArticleEntity } from './entities/article.entity';
import { UserEntity } from '../users/entities/user.entity';
import { RedisService } from '../redis/redis.service';

describe('ArticlesService', () => {
  let service: ArticlesService;
  let articleRepository: Repository<ArticleEntity>;
  let userRepository: Repository<UserEntity>;
  let redisService: RedisService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ArticlesService,
        {
          provide: getRepositoryToken(ArticleEntity),
          useValue: {
            findOne: jest.fn(),
            findAndCount: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(UserEntity),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: RedisService,
          useValue: {
            get: jest.fn(),
            set: jest.fn(),
            del: jest.fn(),
            delByPattern: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ArticlesService>(ArticlesService);
    articleRepository = module.get<Repository<ArticleEntity>>(
      getRepositoryToken(ArticleEntity),
    );
    userRepository = module.get<Repository<UserEntity>>(
      getRepositoryToken(UserEntity),
    );
    redisService = module.get<RedisService>(RedisService);
  });

  // Тест создания статьи
  describe('create', () => {
    it('should create article', async () => {
      const dto = {
        title: 'Test Title',
        text: 'Test Content',
        description: 'Test Description',
        createdAt: '2025-08-14T05:28:52.098Z',
        updatedAt: '2025-08-14T05:28:52.098Z',
      };

      const user = { id: 1 };
      const savedArticle = new ArticleEntity();
      Object.assign(savedArticle, { id: 1, ...dto, userId: user.id });

      jest.spyOn(articleRepository, 'findOne').mockResolvedValue(null);
      jest
        .spyOn(userRepository, 'findOne')
        .mockResolvedValue(user as UserEntity);
      jest
        .spyOn(articleRepository, 'create')
        .mockReturnValue(savedArticle as any);
      jest.spyOn(articleRepository, 'save').mockResolvedValue(savedArticle);
      jest.spyOn(redisService, 'delByPattern').mockResolvedValue();

      const result = await service.create(dto, user.id);

      expect(articleRepository.findOne).toHaveBeenCalledWith({
        where: { title: dto.title },
      });
      expect(redisService.delByPattern).toHaveBeenCalledWith(
        'articles:getAll:*',
      );
      expect(result).toEqual(savedArticle);
    });

    it('should throw ConflictException if title exists', async () => {
      const existingArticle = { id: 1, title: 'Existing Title' };
      jest
        .spyOn(articleRepository, 'findOne')
        .mockResolvedValue(existingArticle as ArticleEntity);

      await expect(
        service.create({ title: 'Existing Title' } as any, 1),
      ).rejects.toThrow('An article with this title already exists.');
    });
  });

  // Тест получения одной статьи
  describe('getOne', () => {
    it('should return article from cache', async () => {
      const cachedArticle = { id: 1, title: 'Cached' };
      jest.spyOn(redisService, 'get').mockResolvedValue(cachedArticle);

      const result = await service.getOne(1);
      expect(result).toEqual(cachedArticle);
      expect(articleRepository.findOne).not.toHaveBeenCalled();
    });

    it('should fetch from DB and cache if not in cache', async () => {
      const dbArticle = { id: 1, title: 'From DB' };
      jest.spyOn(redisService, 'get').mockResolvedValue(null);
      jest
        .spyOn(articleRepository, 'findOne')
        .mockResolvedValue(dbArticle as ArticleEntity);
      jest.spyOn(redisService, 'set').mockResolvedValue();

      const result = await service.getOne(1);

      expect(redisService.set).toHaveBeenCalledWith(
        'articles:getOne:{"id":1}',
        dbArticle,
        3600,
      );
      expect(result).toEqual(dbArticle);
    });

    it('should throw NotFoundException if article not found', async () => {
      jest.spyOn(redisService, 'get').mockResolvedValue(null);
      jest.spyOn(articleRepository, 'findOne').mockResolvedValue(null);

      await expect(service.getOne(999)).rejects.toThrow(
        'Article with ID 999 not found',
      );
    });
  });

  // Тест получения списка статей
  describe('getAll', () => {
    it('should return cached result', async () => {
      const cachedData = {
        items: [{ id: 1 }],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      };
      jest.spyOn(redisService, 'get').mockResolvedValue(cachedData);

      const result = await service.getAll({ page: 1, limit: 10 }, {});
      expect(result).toEqual(cachedData);
    });

    it('should query DB with filters', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[{ id: 1 }], 1]),
      };

      jest
        .spyOn(articleRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);
      jest.spyOn(redisService, 'get').mockResolvedValue(null);
      jest.spyOn(redisService, 'set').mockResolvedValue();

      const result = await service.getAll(
        { page: 1, limit: 10 },
        { userId: 1, dateFrom: '2023-01-01', dateTo: '2023-12-31' },
      );

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'article.userId = :userId',
        { userId: 1 },
      );
      expect(redisService.set).toHaveBeenCalled();
      expect(result.items).toHaveLength(1);
    });
  });

  // Тест обновления статьи
  describe('update', () => {
    it('should update article and clear cache', async () => {
      const existingArticle = { id: 1, title: 'Old Title' };
      const updateDto = {
        title: 'New Title',
        text: 'Updated text',
        description: 'Updated desc',
      };

      jest
        .spyOn(articleRepository, 'findOne')
        .mockResolvedValue(existingArticle as ArticleEntity);
      jest
        .spyOn(articleRepository, 'save')
        .mockResolvedValue({ ...existingArticle, ...updateDto } as any);
      jest.spyOn(redisService, 'del').mockResolvedValue();
      jest.spyOn(redisService, 'delByPattern').mockResolvedValue();

      const result = await service.update(1, updateDto);

      expect(redisService.del).toHaveBeenCalledWith('articles:getOne:{"id":1}');
      expect(redisService.delByPattern).toHaveBeenCalledWith(
        'articles:getAll:*',
      );
      expect(result.title).toBe('New Title');
    });
  });

  // Тест удаления статьи
  describe('delete', () => {
    it('should delete article and clear cache', async () => {
      jest
        .spyOn(articleRepository, 'delete')
        .mockResolvedValue({ affected: 1 } as any);
      jest.spyOn(redisService, 'del').mockResolvedValue();
      jest.spyOn(redisService, 'delByPattern').mockResolvedValue();

      const result = await service.delete(1);

      expect(redisService.del).toHaveBeenCalledWith('articles:getOne:{"id":1}');
      expect(result).toEqual({ status: 'success' });
    });

    it('should throw NotFoundException if article not exists', async () => {
      jest
        .spyOn(articleRepository, 'delete')
        .mockResolvedValue({ affected: 0 } as any);

      await expect(service.delete(999)).rejects.toThrow(
        'Article with ID 999 not found',
      );
    });
  });
});
