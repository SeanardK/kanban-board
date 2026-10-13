import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { Trimmed, TrimmedOrNull } from '../../shared/http/text.js';

const titleRules = { message: 'Use 1 to 255 characters.' };
const descriptionRules = { message: 'Use at most 5000 characters.' };
const positionRules = { message: 'Use a whole number from 0.' };
const columnRules = { message: 'Choose a column on this board.' };
const assigneeRules = { message: 'Choose a member of this board.' };

export class CreateCardDto {
  @Max(999999999, columnRules)
  @Min(1, columnRules)
  @IsInt(columnRules)
  columnId: number;

  @Trimmed()
  @MaxLength(255, titleRules)
  @IsNotEmpty(titleRules)
  @IsString(titleRules)
  title: string;

  @TrimmedOrNull()
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @MaxLength(5000, descriptionRules)
  @IsString(descriptionRules)
  description?: string | null;
}

export class UpdateCardDto {
  @Trimmed()
  @ValidateIf((_, value) => value !== undefined)
  @MaxLength(255, titleRules)
  @IsNotEmpty(titleRules)
  @IsString(titleRules)
  title?: string;

  @TrimmedOrNull()
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @MaxLength(5000, descriptionRules)
  @IsString(descriptionRules)
  description?: string | null;

  @ValidateIf((_, value) => value !== null && value !== undefined)
  @MaxLength(255, assigneeRules)
  @IsString(assigneeRules)
  assigneeId?: string | null;
}

export class MoveCardDto {
  @Max(999999999, columnRules)
  @Min(1, columnRules)
  @IsInt(columnRules)
  columnId: number;

  @Max(100000, positionRules)
  @Min(0, positionRules)
  @IsInt(positionRules)
  position: number;
}
