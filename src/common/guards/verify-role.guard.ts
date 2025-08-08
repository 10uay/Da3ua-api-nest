import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RequestWithUser } from 'src/interfaces/request-with-user.interface';
import { TranslationService } from 'src/common/services/translation.service';

@Injectable()
export class VerifyRoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly translationService: TranslationService,
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // No roles required → allow access
    }

    const req = context.switchToHttp().getRequest<RequestWithUser>();
    const user = req.user;
    const lang = req.headers['accept-language']?.startsWith('en') ? 'en' : 'ar';

    if (!user) {
      throw new ForbiddenException(
        await this.translationService.translate('common.auth.access_denied', lang),
      );
    }

    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException(
        await this.translationService.translate('common.auth.access_denied', lang),
      );
    }

    return true;
  }
}
