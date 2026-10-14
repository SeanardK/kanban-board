import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ChangesInterceptor } from './changes.js';
import { RealtimeGateway } from './realtime.gateway.js';
import { RealtimeHub } from './realtime.hub.js';

@Global()
@Module({
  providers: [RealtimeHub, RealtimeGateway, { provide: APP_INTERCEPTOR, useClass: ChangesInterceptor }],
  exports: [RealtimeHub],
})
export class RealtimeModule {}
