import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        users: [
          {
            id: 1,
            email: 'user@mail.ru',
            password: '$2b$05$Lr8MaPHQ...',
            createdAt: '2025-08-13T12:10:59.680Z',
            updatedAt: '2025-08-13T12:10:59.680Z',
          },
        ],
      },
    },
  })
  @UseGuards(JwtAuthGuard)
  @Get('/getAll')
  getAll() {
    return this.usersService.getAllUsers();
  }
}
