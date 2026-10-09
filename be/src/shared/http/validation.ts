import { ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import { ApiError } from './errors.filter.js';

function fieldsOf(errors: ValidationError[]): Record<string, string> {
  return Object.fromEntries(
    errors.map((error) => {
      const constraints = error.constraints ?? {};
      const message = constraints.whitelistValidation
        ? 'This field is not allowed.'
        : (Object.values(constraints)[0] ?? 'This value is not valid.');
      return [error.property, message];
    }),
  );
}

export const validationPipe = () =>
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    stopAtFirstError: true,
    exceptionFactory: (errors) => new ApiError(422, 'Check the highlighted fields.', fieldsOf(errors)),
  });
