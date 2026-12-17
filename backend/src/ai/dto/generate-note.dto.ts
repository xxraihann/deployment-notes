
import { IsString, MaxLength, MinLength } from 'class-validator';

export class GenerateNoteDto {
  @IsString({ message: 'Teks harus berupa string' })
  @MinLength(5, { message: 'Teks minimal 5 karakter' })
  @MaxLength(2000, { message: 'Teks maksimal 2000 karakter' })
  text: string;
}
