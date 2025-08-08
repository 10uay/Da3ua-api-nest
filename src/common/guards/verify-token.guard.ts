import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { RequestWithUser } from 'src/interfaces/request-with-user.interface';
import { TranslationService } from 'src/common/services/translation.service';
import { User } from 'src/common/entities/user.entity';
import { Repository } from 'typeorm';

interface JwtPayload {
  userId: string;
}

@Injectable()
export class VerifyTokenGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly translationService: TranslationService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) { }

  private attachUser(req: RequestWithUser, user: User): void {
    req.user = user;
  }

  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<RequestWithUser>();
    const authHeader = req.headers['authorization'];
    const lang = req.headers['accept-language']?.startsWith('en') ? 'en' : 'ar';

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        await this.translationService.translate(
          'common.auth.unauthorized_Invalid_token',
          lang,
        ),
      );
    }

    const token = authHeader.split(' ')[1];

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch (err) {
      const messageKey =
        err.name === 'TokenExpiredError'
          ? 'common.auth.session_expired'
          : 'common.auth.unauthorized_Invalid_token';

      throw new UnauthorizedException(
        await this.translationService.translate(messageKey, lang),
      );
    }

    const user = await this.userRepository.findOne({
      where: { id: payload.userId },
    });
    if (!user) {
      throw new NotFoundException(
        await this.translationService.translate(
          'common.auth.user_not_found',
          lang,
        ),
      );
    }

    if (!user.isVerified) {
      throw new ForbiddenException(
        await this.translationService.translate(
          'common.auth.verify_your_email',
          lang,
        ),
      );
    }

    this.attachUser(req, user);
    return true;
  }
}
