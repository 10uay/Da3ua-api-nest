import { Matches } from 'class-validator';
import { EmailDTO } from './Email.dto';

export class VerifyCodeDTO extends EmailDTO {
  @Matches(/^\d{6}$/, { message: 'The code should be 6 numbers' })
  code: number;
}
