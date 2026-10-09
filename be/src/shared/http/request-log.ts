import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const logger = new Logger('request');

export function requestLog(request: Request, response: Response, next: NextFunction) {
  const requestId = randomUUID();
  const started = Date.now();
  const path = request.path;
  response.setHeader('X-Request-Id', requestId);
  response.on('finish', () => {
    logger.log(
      JSON.stringify({
        requestId,
        method: request.method,
        path,
        status: response.statusCode,
        ms: Date.now() - started,
      }),
    );
  });
  next();
}
