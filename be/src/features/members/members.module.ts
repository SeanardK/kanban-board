import { Global, Module } from '@nestjs/common';
import { Mailer } from '../../shared/mail/mailer.service.js';
import { BoardAccess } from './board-access.service.js';
import { MembersController } from './members.controller.js';
import { MembersService } from './members.service.js';

@Global()
@Module({
  controllers: [MembersController],
  providers: [BoardAccess, MembersService, Mailer],
  exports: [BoardAccess, MembersService],
})
export class MembersModule {}
