import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { RecordUserInterceptor } from './record-user.interceptor.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Global()
@Module({
  controllers: [UsersController],
  providers: [UsersService, { provide: APP_INTERCEPTOR, useClass: RecordUserInterceptor }],
  exports: [UsersService],
})
export class UsersModule {}
