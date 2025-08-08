import { Matches } from 'class-validator';
import { VerifyCodeDTO } from './VerifyCode.dto';

export class ResetPasswordDTO extends VerifyCodeDTO {
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,32}$/, {
    message: 'Password must be between 8 and 32 characters and match the required context',
  })
  password: string;
}
