import { Column } from 'typeorm';
import {
  IsInt,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  Min,
  Max,
  IsUrl,
  IsOptional,
  IsNumber,
} from 'class-validator';

export class CertificateImage {
  @Column({ type: 'varchar', length: 2048, nullable: true })
  // @IsOptional()
  @IsUrl()
  url: string;

  @Column('int')
  @IsInt()
  @Min(0)
  @Max(1000) // sane upper bound
  rounded: number;

  @Column('int', { array: true })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2)
  @IsInt({ each: true })
  size: [number, number];

  @Column('int', { array: true })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2)
  @IsInt({ each: true })
  position: [number, number];

  @Column('float', { default: 1 })
  @IsNumber()
  @Min(0)
  @Max(1)
  opacity: number;
}
