import { IsEmail, Length } from 'class-validator';

export class MakeCertificateDTO {
  @IsEmail({}, { message: 'Please enter a valid email address' })
  email: string;

  @Length(3, 20, { message: 'Username must be between 3 and 20 characters' })
  username: string;
}
