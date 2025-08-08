import { Body, Controller, Get, Headers, Param, Post, Query, Req, SetMetadata, UseGuards } from '@nestjs/common';
import { CertificateService } from './certificate.service';
import { VerifyTokenGuard } from 'src/common/guards/verify-token.guard';
import { RequestWithUser } from 'src/interfaces/request-with-user.interface';
import { MakeCertificateDTO } from './dtos/MakeCertificate.dto';
import { VerifyRoleGuard } from 'src/common/guards/verify-role.guard';
import { CreateCertificateDto } from './dtos/CreateCertificate.dto';

@Controller('certificate')
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) { }

  private getLanguage(header: string): string {
    return header?.toLowerCase().startsWith('ar') ? 'ar' : 'en';
  }

  @Get('get-many')
  @UseGuards(VerifyTokenGuard)
  get_certificates(
    @Headers('accept-language') language: string = 'en',
    @Query('accessibility') accessibility: 'private' | 'public',
    @Req() req: RequestWithUser,
  ) {
    const user = req.user;
    return this.certificateService.get_certificates(this.getLanguage(language), user, accessibility);
  }

  @Get('get-one/:id')
  @UseGuards(VerifyTokenGuard)
  get_certificate(
    @Headers('accept-language') language: string = 'en',
    @Param('id') certId: string,
    @Req() req: RequestWithUser,
  ) {
    const user = req.user;
    return this.certificateService.get_certificate(certId, this.getLanguage(language), user);
  }

  @Post('make-one/:id')
  @UseGuards(VerifyTokenGuard)
  make_one_certificate(
    @Body() body: MakeCertificateDTO,
    @Headers('accept-language') language: string = 'en',
    @Param('id') certId: string,
    @Req() req: RequestWithUser,
  ) {
    const user = req.user;
    return this.certificateService.make_one_certificate(body, this.getLanguage(language), certId, user);
  }

  // @Post('make-many/:id')
  // @UseGuards(VerifyTokenGuard)
  // make_many_certificate(
  //   @Body() body: MakeCertificateDTO,
  //   @Headers('accept-language') language: string = 'en',
  //   @Param('id') certId: string,
  //   @Req() req: RequestWithUser,
  // ) {
  //   const user = req.user;
  //   return this.certificateService.make_many_certificate(body, this.getLanguage(language), certId, user);
  // }


  // ADMIN ADMIN ADMIN ADMIN ADMIN
  @UseGuards(VerifyTokenGuard, VerifyRoleGuard)
  @SetMetadata('roles', ['admin'])
  @Post('admin/create-one')
  create_certificate(
    @Body() body: CreateCertificateDto,
    @Headers('accept-language') language: string = 'en',
    @Req() req: RequestWithUser,
  ) {
    const user = req.user;
    return this.certificateService.create_certificate(body, this.getLanguage(language), user);
  }

}
