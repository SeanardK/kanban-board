import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import type { Config } from './shared/config/config.js';
import { requestLog } from './shared/http/request-log.js';

export function configureApp(app: NestExpressApplication, config: Config) {
  app.setGlobalPrefix('api');
  app.set('trust proxy', config.trustProxy);
  app.disable('x-powered-by');
  app.use(requestLog);
  app.use(helmet());
  app.useBodyParser('json', { limit: '20kb' });
  app.enableShutdownHooks();
}
