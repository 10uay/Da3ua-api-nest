import { IsEmail, Matches } from 'class-validator';

export class LogInDTO {
  @IsEmail({}, { message: 'Please enter a valid email address' })
  email: string;

  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,32}$/, {
    message: 'Password must be between 8 and 32 characters and match the required context',
  })
  password: string;
}
