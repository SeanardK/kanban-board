import { Module, type DynamicModule } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { ActivityModule } from './features/activity/activity.module.js';
import { AuthModule } from './features/auth/auth.module.js';
import { BoardsModule } from './features/boards/boards.module.js';
import { CardsModule } from './features/cards/cards.module.js';
import { CommentsModule } from './features/comments/comments.module.js';
import { ColumnsModule } from './features/columns/columns.module.js';
import { HealthModule } from './features/health/health.module.js';
import { MembersModule } from './features/members/members.module.js';
import { RealtimeModule } from './features/realtime/realtime.module.js';
import { UsersModule } from './features/users/users.module.js';
import { ConfigModule } from './shared/config/config.module.js';
import type { Config } from './shared/config/config.js';
import { DatabaseModule } from './shared/db/database.module.js';
import { EnvelopeInterceptor } from './shared/http/envelope.js';
import { ErrorsFilter } from './shared/http/errors.filter.js';
import { validationPipe } from './shared/http/validation.js';

@Module({})
export class AppModule {
  static register(config: Config): DynamicModule {
    return {
      module: AppModule,
      imports: [
        ConfigModule.register(config),
        DatabaseModule,
        ThrottlerModule.forRoot([{ ttl: 60_000, limit: config.writeRateLimit }]),
        AuthModule,
        UsersModule,
        MembersModule,
        ActivityModule,
        RealtimeModule,
        BoardsModule,
        ColumnsModule,
        CardsModule,
        CommentsModule,
        HealthModule,
      ],
      providers: [
        { provide: APP_FILTER, useClass: ErrorsFilter },
        { provide: APP_INTERCEPTOR, useClass: EnvelopeInterceptor },
        { provide: APP_PIPE, useFactory: validationPipe },
      ],
    };
  }
}
