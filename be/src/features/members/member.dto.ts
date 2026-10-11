import { Transform } from 'class-transformer';
import { IsEmail, IsIn, MaxLength } from 'class-validator';

const emailRules = { message: 'Enter a valid email address.' };
const roleRules = { message: 'Choose admin or member.' };

export class InviteDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @MaxLength(254, emailRules)
  @IsEmail({}, emailRules)
  email: string;

  @IsIn(['admin', 'member'], roleRules)
  role: 'admin' | 'member';
}

export class ChangeRoleDto {
  @IsIn(['admin', 'member'], roleRules)
  role: 'admin' | 'member';
}
