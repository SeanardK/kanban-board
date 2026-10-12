import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { Trimmed } from '../../shared/http/text.js';

const nameRules = { message: 'Use 1 to 255 characters.' };
const positionRules = { message: 'Use a whole number from 0.' };

export class CreateColumnDto {
  @Trimmed()
  @MaxLength(255, nameRules)
  @IsNotEmpty(nameRules)
  @IsString(nameRules)
  name: string;
}

export class UpdateColumnDto {
  @Trimmed()
  @ValidateIf((_, value) => value !== undefined)
  @MaxLength(255, nameRules)
  @IsNotEmpty(nameRules)
  @IsString(nameRules)
  name?: string;

  @ValidateIf((_, value) => value !== undefined)
  @Max(100000, positionRules)
  @Min(0, positionRules)
  @IsInt(positionRules)
  position?: number;
}
