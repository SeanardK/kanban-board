import { Controller, Get } from '@nestjs/common';
import { Message } from '../../shared/http/envelope.js';
import { CurrentUser, type Identity } from '../auth/identity.js';

@Controller('me')
export class UsersController {
  @Get()
  @Message('Account found.')
  me(@CurrentUser() { id, email, name }: Identity) {
    return { id, email, name };
  }
}
