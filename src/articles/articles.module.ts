import { Module } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { ArticlesController } from './articles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../users/entities/user.entity';
import { ArticleEntity } from './entities/article.entity';
import { JwtModule } from '@nestjs/jwt';
import { RedisModule } from '../redis/redis.module';

@Module({
  providers: [ArticlesService],
  controllers: [ArticlesController],
  imports: [
    TypeOrmModule.forFeature([ArticleEntity, UserEntity]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secret_key',
      signOptions: { expiresIn: '24h' },
    }),
    RedisModule,
  ],
  exports: [ArticlesService],
})
export class ArticlesModule {}
