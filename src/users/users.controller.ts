import { Body, Controller, Post } from '@nestjs/common';
import { ICreateUserResponse } from '@/type/users';
import { UsersService } from './users.service';
import { CreateUserDto } from './users.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('create')
  createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<ICreateUserResponse> {
    return this.usersService.createUser(createUserDto);
  }
}
