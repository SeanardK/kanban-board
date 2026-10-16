import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.js';
import { Config } from './shared/config/config.js';
import { seedDemoData } from './shared/db/seed.js';

const config = new Config(process.env);
const app = await NestFactory.create<NestExpressApplication>(AppModule.register(config), { bodyParser: false });
configureApp(app, config);
if (config.runSeed && (await seedDemoData(app.get(DataSource)))) new Logger('seed').log('demo data added');
await app.listen(config.port);
