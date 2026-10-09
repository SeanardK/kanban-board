import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.js';
import { Config } from './shared/config/config.js';

const config = new Config(process.env);
const app = await NestFactory.create<NestExpressApplication>(AppModule.register(config), { bodyParser: false });
configureApp(app, config);
await app.listen(config.port);
