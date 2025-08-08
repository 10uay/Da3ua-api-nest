import {
  Matches,
  Length,
} from 'class-validator';
import { LogInDTO } from './LogIn.dto';

export class SignUpDTO extends LogInDTO {
  @Length(3, 20, { message: 'Username must be between 3 and 20 characters' })
  username: string;

  @Matches(/^\d{9,12}$/, {
    message: 'ID card must only contain digits',
  })
  idCard: string;
}
