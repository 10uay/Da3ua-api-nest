import { Body, Controller, Headers, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CheckEmailDTO } from './dtos/CheckEmail.dto';
import { CheckIdDTO } from './dtos/CheckId.dto';
import { SignUpDTO } from './dtos/signUp.dto';
import { LogInDTO } from './dtos/LogIn.dto';
import { VerifyCodeDTO } from './dtos/VerifyCode.dto';
import { EmailDTO } from './dtos/Email.dto';
import { ResetPasswordDTO } from './dtos/ResetPassword.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  private getLanguage(header: string): string {
    return header?.toLowerCase().startsWith('ar') ? 'ar' : 'en';
  }

  @Post('check-email')
  check_email(
    @Body() body: CheckEmailDTO,
    @Headers('accept-language') language: string = 'en',
  ) {
    return this.authService.check_email(body, this.getLanguage(language));
  }

  @Post('check-id')
  check_id(
    @Body() body: CheckIdDTO,
    @Headers('accept-language') language: string = 'en',
  ) {
    return this.authService.check_id(body, this.getLanguage(language));
  }

  @Post('signup')
  signup(
    @Body() body: SignUpDTO,
    @Headers('accept-language') language: string = 'en',
  ) {
    return this.authService.signup(body, this.getLanguage(language));
  }

  @Post('login')
  login(
    @Body() body: LogInDTO,
    @Headers('accept-language') language: string = 'en',
  ) {
    return this.authService.login(body, this.getLanguage(language));
  }

  // Confirmation account
  @Post('verify-account')
  verify_account(
    @Body() body: VerifyCodeDTO,
    @Headers('accept-language') language: string = 'en',
  ) {
    return this.authService.verify_account(body, this.getLanguage(language));
  }

  @Post('resend-verification-code')
  resend_verification_code(
    @Body() body: EmailDTO,
    @Headers('accept-language') language: string = 'en',
  ) {
    return this.authService.resend_verification_code(
      body,
      this.getLanguage(language),
    );
  }

  // Reset password
  @Post('send-password-code')
  send_password_code(
    @Body() body: EmailDTO,
    @Headers('accept-language') language: string = 'en',
  ) {
    return this.authService.send_password_code(
      body,
      this.getLanguage(language),
    );
  }

  @Post('confirm-password-code')
  confirm_password_code(
    @Body() body: VerifyCodeDTO,
    @Headers('accept-language') language: string = 'en',
  ) {
    return this.authService.confirm_password_code(
      body,
      this.getLanguage(language),
    );
  }

  @Post('reset-password')
  reset_password(
    @Body() body: ResetPasswordDTO,
    @Headers('accept-language') language: string = 'en',
  ) {
    return this.authService.reset_password(
      body,
      this.getLanguage(language),
    );
  }
}
