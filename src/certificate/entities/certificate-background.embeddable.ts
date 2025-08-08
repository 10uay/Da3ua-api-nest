import { Column } from 'typeorm';
import {
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  IsInt,
  IsUrl,
  Length,
} from 'class-validator';

export class CertificateBackground {
  @Column({ type: 'varchar', length: 2048 })
  @IsUrl()
  @Length(1, 2048)
  url: string;

  @Column('int', { array: true })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2)
  @IsInt({ each: true })
  size: [number, number];
}
