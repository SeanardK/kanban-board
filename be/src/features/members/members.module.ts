import { Global, Module } from '@nestjs/common';
import { BoardAccess } from './board-access.service.js';

@Global()
@Module({ providers: [BoardAccess], exports: [BoardAccess] })
export class MembersModule {}
