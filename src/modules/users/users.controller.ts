import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe.js';
import { ZodPipe } from '../../common/pipes/zod.pipe.js';
import { createUserSchema, type CreateUserDto } from './dto/create-user.dto.js';
import { listUsersSchema, type ListUsersDto } from './dto/list-users.dto.js';
import { updateUserSchema, type UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';

// NOTE: these routes are open until the auth guards exist. Do not deploy as is.
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post()
  create(@Body(new ZodPipe(createUserSchema)) dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @Get()
  list(@Query(new ZodPipe(listUsersSchema)) q: ListUsersDto) {
    return this.users.findAll(q.page, q.limit);
  }

  @Get(':id')
  get(@Param('id', ParseObjectIdPipe) id: string) {
    return this.users.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body(new ZodPipe(updateUserSchema)) dto: UpdateUserDto,
  ) {
    return this.users.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.users.remove(id);
  }
}
