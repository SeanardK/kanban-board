import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Response } from 'express';

const codes: Record<number, string> = {
  400: 'ERR_BAD_REQUEST',
  401: 'ERR_UNAUTHORIZED',
  403: 'ERR_FORBIDDEN',
  404: 'ERR_NOT_FOUND',
  409: 'ERR_CONFLICT',
  413: 'ERR_TOO_LARGE',
  422: 'ERR_VALIDATION',
  429: 'ERR_RATE_LIMITED',
  503: 'ERR_UNAVAILABLE',
};

const messages: Record<number, string> = {
  400: 'The request could not be read.',
  404: 'That address does not exist.',
  413: 'The request is too large.',
  429: 'Too many requests. Try again in a minute.',
};

export class ApiError extends HttpException {
  constructor(
    status: number,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message, status);
  }
}

@Catch()
export class ErrorsFilter implements ExceptionFilter {
  private readonly logger = new Logger('errors');

  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status =
      error instanceof HttpException ? error.getStatus() : ((error as { status?: number }).status ?? 500);
    if (!(status in codes)) {
      this.logger.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
      response.status(500).json({ message: 'Something went wrong.', code: 'ERR_INTERNAL' });
      return;
    }
    const expected = error instanceof ApiError;
    response.status(status).json({
      message: expected ? error.message : (messages[status] ?? 'The request could not be handled.'),
      code: codes[status],
      ...(expected && error.fields ? { fields: error.fields } : {}),
    });
  }
}
