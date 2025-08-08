import { IsEmail } from 'class-validator';

export class EmailDTO {
  // @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Please enter a valid email address' })
  email: string;
}
