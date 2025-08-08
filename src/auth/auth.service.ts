import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { hash, verify } from 'argon2';
import { I18nService } from 'nestjs-i18n';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/common/entities/user.entity';
import { MoreThan, Repository } from 'typeorm';
import { SignUpDTO } from './dtos/signUp.dto';
import { LogInDTO } from './dtos/LogIn.dto';
import { FieldValidatorService } from 'src/common/services/field-validator.service';
import { TokenService } from 'src/common/services/token.service';
import { CheckEmailDTO } from './dtos/CheckEmail.dto';
import { CheckIdDTO } from './dtos/CheckId.dto';
import { VerifyCodeDTO } from './dtos/VerifyCode.dto';
import { EmailDTO } from './dtos/Email.dto';
import { ResetPasswordDTO } from './dtos/ResetPassword.dto';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly i18n: I18nService,
    private readonly mailService: MailService,
    private readonly fieldValidatorService: FieldValidatorService,
    private readonly tokenService: TokenService,
  ) { }

  // CHECK-EMAIL
  async check_email(body: CheckEmailDTO, lang: string) {
    const trimmedEmail = body.email.trim();
    // Check for existing user
    const userExists = await this.userRepository.findOne({
      where: { email: trimmedEmail },
    });
    // Handle different scenarios based on purpose
    if (body.purpose === 'login') {
      if (!userExists) {
        throw new BadRequestException(
          this.i18n.translate('common.auth.user_not_found', { lang }),
        );
      }
    } else if (body.purpose === 'signup') {
      if (userExists) {
        throw new BadRequestException(
          this.i18n.translate('common.auth.email_taken', { lang }),
        );
      }
    }

    return {
      success: true,
    };
  }

  // CHECK-ID
  async check_id(body: CheckIdDTO, lang: string) {
    const trimmedID = body.idCard.trim();
    // Check for existing user
    const userExists = await this.userRepository.findOne({
      where: { email: trimmedID },
    });
    // Handle different scenarios based on purpose
    if (userExists)
      throw new BadRequestException(
        this.i18n.translate('common.auth.id_card_in_use', { lang }),
      );

    return {
      success: true,
    };
  }

  // SIGN-UP
  async signup(body: SignUpDTO, lang: string) {
    const { email, password, username, idCard } = body;

    const trimmedEmail = email.trim();
    const trimmedIdCard = idCard.trim();

    // Check for existing user and ID card
    await this.fieldValidatorService.checkDuplicate(
      this.userRepository,
      'email',
      trimmedEmail,
      'common.auth.email_in_use',
      lang,
    );
    await this.fieldValidatorService.checkDuplicate(
      this.userRepository,
      'idCard',
      trimmedIdCard,
      'common.auth.id_card_in_use',
      lang,
    );

    const hashedPassword = await hash(password);

    // Generate verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000);

    const balanceExpiresAt = new Date();
    balanceExpiresAt.setFullYear(balanceExpiresAt.getFullYear() + 1); // Expires in 1 year

    const verificationCodeExpiresAt = new Date();
    verificationCodeExpiresAt.setMinutes(
      verificationCodeExpiresAt.getMinutes() + 30,
    ); // Expires in 30 minutes

    // Create USER
    const newUser = this.userRepository.create({
      ...body,
      email: trimmedEmail,
      password: hashedPassword,
      username: username.trim(),
      idCard: trimmedIdCard,
      verificationCode,
      verificationCodeExpiresAt,
      balanceExpiresAt,
    });
    await this.userRepository.save(newUser);

    // Send verification email
    // await this.mailService.sendVerificationEmail({
    //   lang,
    //   email: newUser.email,
    //   username: newUser.username,
    //   verificationCode: String(verificationCode),
    // });

    const msg = this.i18n.translate('common.auth.signup_success', {
      lang,
    });
    return {
      success: true,
      message: msg,
      email: trimmedEmail,
    };
  }

  // SIGN-IN
  async login(body: LogInDTO, lang: string) {
    const { email, password } = body;

    const trimmedEmail = email.trim();

    // Check for existing user
    const userExists = await this.userRepository.findOne({
      where: { email: trimmedEmail },
    });
    if (!userExists) {
      throw new BadRequestException(
        this.i18n.translate('common.auth.user_not_found', {
          lang,
        }),
      );
    }

    // Verify password
    const isPasswordValid = await verify(userExists.password, password);
    if (!isPasswordValid) {
      throw new UnauthorizedException(
        this.i18n.translate('common.auth.invalid_password', {
          lang,
        }),
      );
    }

    // Check verification status
    if (!userExists.isVerified) {
      // Generate verification code
      const verificationCode = Math.floor(100000 + Math.random() * 900000);
      // // Send verification email
      // await sendVerificationEmail({
      //   lang,
      //   email: userExists.email,
      //   verificationCode,
      //   username: userExists.username,
      // });

      const verificationCodeExpiresAt = new Date();
      verificationCodeExpiresAt.setMinutes(
        verificationCodeExpiresAt.getMinutes() + 30,
      ); // Expires in 30 minutes

      userExists.verificationCode = verificationCode;
      userExists.verificationCodeExpiresAt = verificationCodeExpiresAt;
      await this.userRepository.save(userExists);

      const response = new ForbiddenException(
        this.i18n.translate('common.auth.verify_email', {
          lang,
        }),
      ).getResponse();
      const payload = {
        ...(typeof response === 'string' ? { message: response } : response),
        verificationRequired: true,
      };
      throw new ForbiddenException(payload);
    }

    // Generate token
    const token = await this.tokenService.generateToken({
      userId: userExists.id,
      email: userExists.email,
    });

    const {
      id,
      password: _,
      verificationCode,
      verificationCodeExpiresAt,
      certificates,
      isVerified,
      resetPasswordCode,
      resetPasswordExpiresAt,
      createdAt,
      updatedAt,
      ...safeUser
    } = userExists;
    const msg = this.i18n.translate('common.auth.login_success', {
      lang,
    });
    return {
      success: true,
      message: msg,
      token,
      user: safeUser,
    };
  }

  // VERIFY-ACCOUNT
  async verify_account(body: VerifyCodeDTO, lang: string) {
    const { email, code } = body;
    // Find user with valid verification code
    const user = await this.userRepository.findOne({
      where: {
        email,
        verificationCode: code,
        verificationCodeExpiresAt: MoreThan(new Date()),
      },
    });
    if (!user) {
      throw new BadRequestException(
        this.i18n.translate('common.auth.expired_code', {
          lang,
        }),
      );
    }

    // Check if already verified
    if (user.isVerified) {
      throw new BadRequestException(
        this.i18n.translate('common.auth.already_verified', {
          lang,
        }),
      );
    }

    // Update user
    user.isVerified = true;
    user.verificationCode = null;
    user.verificationCodeExpiresAt = null;
    await this.userRepository.save(user);

    // Generate token
    // const token = await this.tokenService.generateToken({
    //   userId: user.id,
    //   email: user.email,
    // });

    const msg = this.i18n.translate('common.auth.verified_successfully', {
      lang,
    });
    return {
      success: true,
      message: msg,
      // token,
      user,
    };
  }

  // RESEND-VERIFICATION-CODE
  async resend_verification_code(body: EmailDTO, lang: string) {
    const { email } = body;

    const user = await this.userRepository.findOne({
      where: {
        email,
      },
    });
    if (!user) {
      throw new BadRequestException(
        this.i18n.translate('common.auth.user_not_found', {
          lang,
        }),
      );
    }

    // Check if already verified
    if (user.isVerified) {
      throw new BadRequestException(
        this.i18n.translate('common.auth.already_verified', {
          lang,
        }),
      );
    }

    // Generate verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000);

    const verificationCodeExpiresAt = new Date();
    verificationCodeExpiresAt.setMinutes(
      verificationCodeExpiresAt.getMinutes() + 30,
    ); // Expires in 30 minutes

    user.verificationCode = verificationCode;
    user.verificationCodeExpiresAt = verificationCodeExpiresAt;
    await this.userRepository.save(user);

    // Send verification email
    // await this.mailService.sendVerificationEmail({
    //   lang,
    //   email: user.email,
    //   username: user.username,
    //   verificationCode: String(verificationCode),
    // });


    const msg = this.i18n.translate('common.auth.verification_code_sent', {
      lang,
    });
    return {
      success: true,
      message: msg,
    };
  }

  // SEND-PASSWORD-CODE
  async send_password_code(body: EmailDTO, lang: string) {
    const { email } = body;

    const user = await this.userRepository.findOne({
      where: {
        email,
      },
    });
    if (!user) {
      throw new BadRequestException(
        this.i18n.translate('common.auth.user_not_found', {
          lang,
        }),
      );
    }

    // Generate reset passowrd code
    const resetPasswordCode = Math.floor(100000 + Math.random() * 900000);

    const resetPasswordExpiresAt = new Date();
    resetPasswordExpiresAt.setMinutes(resetPasswordExpiresAt.getMinutes() + 30); // Expires in 30 minutes

    user.resetPasswordCode = resetPasswordCode;
    user.resetPasswordExpiresAt = resetPasswordExpiresAt;
    await this.userRepository.save(user);

    // Send Password Reset email
    // await this.mailService.sendPasswordResetEmail({
    //   lang,
    //   email: user.email,
    //   username: user.username,
    //   resetCode: String(resetPasswordCode),
    // });

    const msg = this.i18n.translate('common.auth.password_reset_code_sent', {
      lang,
    });
    return {
      success: true,
      message: msg,
    };
  }

  // CONFIRM-PASSOWRD-CODE
  async confirm_password_code(body: VerifyCodeDTO, lang: string) {
    const { email, code } = body;

    const user = await this.userRepository.findOne({
      where: {
        email: email.trim(),
        resetPasswordCode: Number(code),
        resetPasswordExpiresAt: MoreThan(new Date()),
      },
    });
    if (!user) {
      throw new BadRequestException(
        this.i18n.translate('common.auth.expired_code', {
          lang,
        }),
      );
    }

    user.resetPasswordExpiresAt = null;
    await this.userRepository.save(user);

    const msg = this.i18n.translate(
      'common.auth.password_reset_code_validated_successfully',
      {
        lang,
      },
    );
    return {
      success: true,
      message: msg,
    };
  }

  // RESET-PASSWORD
  async reset_password(body: ResetPasswordDTO, lang: string) {
    const { email, code, password } = body;

    // Find user with valid reset code
    const user = await this.userRepository.findOne({
      where: {
        email,
        resetPasswordCode: code,
      },
    });
    if (!user) {
      throw new BadRequestException(
        this.i18n.translate('common.auth.expired_code', {
          lang,
        }),
      );
    }

    // Hash and update password
    const hashedPassword = await hash(password);

    user.password = hashedPassword;
    user.resetPasswordCode = null;
    user.resetPasswordExpiresAt = null;

    await this.userRepository.save(user);

    const msg = this.i18n.translate(
      'common.auth.password_reset_success',
      {
        lang,
      },
    );
    return {
      success: true,
      message: msg,
    };
  };
}
