import { Injectable, Param, PipeTransform } from '@nestjs/common';
import { ApiError } from './errors.filter.js';

@Injectable()
export class IdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = Number(value);
    if (!/^\d{1,9}$/.test(value) || id === 0) throw new ApiError(404, 'That record was not found.');
    return id;
  }
}

export const Id = (name: string) => Param(name, new IdPipe());
