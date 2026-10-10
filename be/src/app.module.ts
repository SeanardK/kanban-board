import { Module, type DynamicModule } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { AuthModule } from './features/auth/auth.module.js';
import { HealthModule } from './features/health/health.module.js';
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
      imports: [ConfigModule.register(config), DatabaseModule, AuthModule, UsersModule, HealthModule],
      providers: [
        { provide: APP_FILTER, useClass: ErrorsFilter },
        { provide: APP_INTERCEPTOR, useClass: EnvelopeInterceptor },
        { provide: APP_PIPE, useFactory: validationPipe },
      ],
    };
  }
}
