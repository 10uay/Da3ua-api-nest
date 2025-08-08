import { Column } from 'typeorm';
import {
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  IsInt,
  Min,
  Max,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class CertificateQR {
  @Column('int', { array: true })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2)
  @IsInt({ each: true })
  position: [number, number];

  @Column('int')
  @IsInt()
  @Min(1)
  @Max(2000) // Prevent absurd values
  width: number;

  @Column({ type: 'varchar', length: 16 })
  @IsString()
  @Length(1, 16)
  @Matches(/^#([0-9a-f]{3}|[0-9a-f]{6})$|^[a-zA-Z]+$/, {
    message: 'Color must be a valid hex code or CSS color name',
  })
  color: string;
}
