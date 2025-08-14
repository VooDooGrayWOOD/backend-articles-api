# Backend part of the application on NestJS, TypeORM, Redis, PostgreSQL

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-262627?style=for-the-badge)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

## Содержание

1. [Быстрый старт](#быстрый-старт)
2. [Функциональность](#функциональность)
3. [API Endpoints](#api-endpoints)
4. [Структура проекта](#структура-проекта)
5. [Кэширование](#кэширование)
6. [Тестирование](#тестирование)
7. [Swagger Документация](#документация)

## Быстрый старт <a id="быстрый-старт"></a>

### Предварительные требования

- Node.js v18.20.2
- PostgreSQL
- Redis
- npm

### Установка

```bash
    git clone https://github.com/VooDooGrayWOOD/backend-articles-api.git
    cd backend-articles-api
    npm install
```

### Настройка окружения

Создайте .env файл:

```bash
    # Database
    DB_HOST='127.0.0.1'
    PORT=3000
    POSTGRES_HOST=localhost
    POSTGRES_USER=postgres
    POSTGRES_DB=article_db
    POSTGRES_PASSWORD=password
    POSTGRES_PORT=5432

    # JWT
    JWT_SECRET=your_strong_secret_here
    JWT_EXPIRES_IN=3600s

    # Redis
    REDIS_HOST=localhost
    REDIS_PORT=6379
    REDIS_TTL=3600
```

### Запуск

```bash
# Разработка
npm run start:dev

# Продакшен
npm run build
npm run start:prod
```

## Функциональность <a id="функциональность"></a>

Основные возможности

    ✅ Полноценный CRUD для статей

    🔐 JWT-аутентификация

    ⚡ Кэширование в Redis

    📝 Валидация входящих данных

    🔍 Пагинация и фильтрация

Безопасность

    Защищенные роуты с JWT

    Валидация всех входящих данных

    Хеширование паролей

## API Endpoints <a id="api-endpoints"></a>

### Аутентификация

| Метод  | Эндпоинт      | Тело запроса                          | Описание             |
| ------ | ------------- | ------------------------------------- | -------------------- |
| `POST` | `/auth/login` | `{ email: string, password: string }` | Получение JWT токена |

### Пользователи

| Метод  | Эндпоинт        | Тело запроса | Описание                     |
| ------ | --------------- | ------------ | ---------------------------- |
| `POST` | `/users/getAll` | -            | Получение всех пользователей |

### Статьи

| Метод    | Эндпоинт                | Параметры/Тело                      | Описание              |
| -------- | ----------------------- | ----------------------------------- | --------------------- |
| `GET`    | `/articles/getAll`      | `?page=1&limit=10`                  | Получить все статьи   |
| `POST`   | `/articles/create`      | `{ title: string, text: string }`   | Создать статью        |
| `GET`    | `/articles/getOne/{id}` | -                                   | Получить статью по ID |
| `PATCH`  | `/articles/update/{id}` | `{ title?: string, text?: string }` | Обновить статью       |
| `DELETE` | `/articles/delete/{id}` | -                                   | Удалить статью        |

## Структура проекта <a id="структура-проекта"></a>

```bash
src/
├── articles/
│   ├── dto/
│   │   ├── create-article.dto.ts
│   │   └── update-article.dto.ts
│   ├── entities/
│   │   └── article.entity.ts
│   ├── articles.controller.ts
│   ├── articles.service.ts
│   └── articles.module.ts
├── auth/
│   ├── strategies/
│   │   └── jwt.strategy.ts
│   ├── auth.controller.ts
│   └── auth.service.ts
├── users/
│   ├── entities/
│   │   └── user.entity.ts
│   └── users.service.ts
└── shared/
    ├── redis/
    │   └── redis.module.ts
    └── exceptions/
        └── validation.exception.ts
```

## Кэширование <a id="кэширование"></a>

Стратегия кэширования

    Индивидуальные статьи:
    Ключ: articles:getOne:{id}
    TTL: 1 час

    Списки статей:
    Ключ: articles:getAll:{params}
    TTL: 2 часа

Инвалидация кэша

При операциях записи автоматически очищается:

    Кэш конкретной статьи (при update/delete)

    Все кэши списков статей (при любых изменениях)

## Тестирование <a id="тестирование"></a>

Unit-тесты

```bash
npm test
```

Результаты тестирования:

```bash
---------------------|---------|----------|---------|---------|-------------------
File                 | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
---------------------|---------|----------|---------|---------|-------------------
All files            |     100 |      100 |     100 |     100 |
articles             |     100 |      100 |     100 |     100 |
articles.service.ts  |     100 |      100 |     100 |     100 |
---------------------|---------|----------|---------|---------|-------------------
```

## Swagger Документация <a id="документация"></a>

API полностью документировано с использованием Swagger UI. После запуска приложения документация доступна по адресу:

`http://localhost:3000/api/docs`

### Настройка Swagger

Документация генерируется автоматически с помощью `@nestjs/swagger`. Основные настройки:

```typescript
// main.ts
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

const config = new DocumentBuilder()
  .setTitle('Articles API')
  .setDescription('API for managing articles with caching')
  .setVersion('1.0')
  .addBearerAuth()
  .build();

const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('api/docs', app, document);
```
