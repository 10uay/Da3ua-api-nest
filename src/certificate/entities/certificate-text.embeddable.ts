import { Column } from 'typeorm';
import {
  IsString,
  Length,
  IsEnum,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  IsInt,
  IsNumber,
  Min,
  Max,
  Matches,
} from 'class-validator';

export type FontFamily =
  | 'Amiri' | 'Cairo' | 'Qahiri' | 'Rakkas' | 'ReemKufi' | 'Rubik'
  | 'BigShoulders' | 'BigShouldersStencil' | 'lansui' | 'jaini'
  | 'PlaywriteHU' | 'Ponomar' | 'Roboto' | 'RockSalt' | 'Tektur';

export type FontWeight =
  | 'Thin' | 'ExtraLight' | 'Light' | 'Regular' | 'Medium'
  | 'SemiBold' | 'Bold' | 'ExtraBold' | 'Black';

export class CertificateText {
  @Column({ type: 'varchar', length: 100 })
  @IsString()
  @Length(1, 100)
  content: string;

  @Column('int', { array: true })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2)
  @IsInt({ each: true })
  size: [number, number]; // [width, height]

  @Column('int', { array: true })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2)
  @IsInt({ each: true })
  position: [number, number]; // [x, y]

  @Column('int')
  @IsInt()
  @Min(1)
  @Max(500)
  fontSize: number;

  @Column({
    type: 'enum',
    enum: [
      'Amiri', 'Cairo', 'Qahiri', 'Rakkas', 'ReemKufi', 'Rubik',
      'BigShoulders', 'BigShouldersStencil', 'lansui', 'jaini',
      'PlaywriteHU', 'Ponomar', 'Roboto', 'RockSalt', 'Tektur',
    ],
  })
  @IsEnum([
    'Amiri', 'Cairo', 'Qahiri', 'Rakkas', 'ReemKufi', 'Rubik',
    'BigShoulders', 'BigShouldersStencil', 'lansui', 'jaini',
    'PlaywriteHU', 'Ponomar', 'Roboto', 'RockSalt', 'Tektur',
  ])
  family: FontFamily;

  @Column({ type: 'varchar', length: 16 })
  @Length(1, 16)
  @Matches(/^#([0-9a-f]{3}|[0-9a-f]{6})$|^[a-zA-Z]+$/, {
    message: 'Color must be a valid hex code or CSS color name',
  })
  color: string;

  @Column('float', { default: 1 })
  @IsNumber()
  @Min(0)
  @Max(1)
  opacity: number;

  @Column({
    type: 'enum',
    enum: [
      'Thin', 'ExtraLight', 'Light', 'Regular', 'Medium',
      'SemiBold', 'Bold', 'ExtraBold', 'Black',
    ],
    default: 'Regular',
  })
  @IsEnum([
    'Thin', 'ExtraLight', 'Light', 'Regular', 'Medium',
    'SemiBold', 'Bold', 'ExtraBold', 'Black',
  ])
  weight: FontWeight;

  @Column({
    type: 'enum',
    enum: ['left', 'center', 'right'],
    default: 'center',
  })
  @IsEnum(['left', 'center', 'right'])
  align: 'left' | 'center' | 'right';
}
