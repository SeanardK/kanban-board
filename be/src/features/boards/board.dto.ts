import { IsNotEmpty, IsString, MaxLength, ValidateIf } from 'class-validator';
import { Trimmed, TrimmedOrNull } from '../../shared/http/text.js';

const nameRules = { message: 'Use 1 to 255 characters.' };
const descriptionRules = { message: 'Use at most 5000 characters.' };

export class CreateBoardDto {
  @Trimmed()
  @MaxLength(255, nameRules)
  @IsNotEmpty(nameRules)
  @IsString(nameRules)
  name: string;

  @TrimmedOrNull()
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @MaxLength(5000, descriptionRules)
  @IsString(descriptionRules)
  description?: string | null;
}

export class UpdateBoardDto {
  @Trimmed()
  @ValidateIf((_, value) => value !== undefined)
  @MaxLength(255, nameRules)
  @IsNotEmpty(nameRules)
  @IsString(nameRules)
  name?: string;

  @TrimmedOrNull()
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @MaxLength(5000, descriptionRules)
  @IsString(descriptionRules)
  description?: string | null;
}
