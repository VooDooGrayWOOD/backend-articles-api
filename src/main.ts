import { randomUUID } from 'crypto';
global.crypto = { randomUUID } as any;
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from './pipes/validation.pipes';

async function bootstrap() {
  const PORT = process.env.PORT || 3000;
  const HOST = process.env.DB_HOST || '127.0.0.1';
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('test-task')
    .setDescription('documentation for the test-task')
    .setVersion('1.0.0')
    .addTag('VooDoo_GrayWOOD')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
  app.useGlobalPipes(new ValidationPipe());
  await app.listen(PORT, HOST, () =>
    console.log(`Server started on port http://${HOST}:${PORT}`),
  );
}
bootstrap();
