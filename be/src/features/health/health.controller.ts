import { Controller, Get } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Message } from '../../shared/http/envelope.js';
import { ApiError } from '../../shared/http/errors.filter.js';

@Controller('health')
export class HealthController {
  constructor(private readonly database: DataSource) {}

  @Get()
  @Message('Service is healthy.')
  async health() {
    try {
      await this.database.query('SELECT 1');
    } catch {
      throw new ApiError(503, 'Database is unavailable.');
    }
    return { status: 'ok' };
  }
}
