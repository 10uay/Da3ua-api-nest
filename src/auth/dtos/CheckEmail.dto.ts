import { IsIn } from 'class-validator';
import { EmailDTO } from './Email.dto';

export class CheckEmailDTO extends EmailDTO {
  @IsIn(['login', 'signup'])
  purpose: 'login' | 'signup';
}
