import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/common/entities/user.entity';
import { Certificate } from './entities/certificate.entity';
import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { MakeCertificateDTO } from './dtos/MakeCertificate.dto';
import { MailService } from 'src/mail/mail.service';
import PDFDocument from 'pdfkit';
import { PassThrough } from 'stream';
import { Follower } from 'src/follower/entities/follower.entity';
import { backgroundPdf } from './utils/background-pdf';
import { imagesPdf } from './utils/images-pdf';
import { textsPdf } from './utils/texts-pdf';
import { qrPdf } from './utils/qr-pdf';
import { Document } from 'src/follower/entities/document.entity';
import { CreateCertificateDTO } from './dtos/CreateCertificate.dto';

interface CertificateMakerProps {
  email: string, username: string,
  user: User;
  certificate: Certificate;
}

@Injectable()
export class CertificateService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Follower)
    private readonly followerRepository: Repository<Follower>,
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
    @InjectRepository(Certificate)
    private readonly certificateRepository: Repository<Certificate>,
    private readonly i18n: I18nService,
    private readonly mailService: MailService,
  ) { }

  private async makeCertificate({
    email, username,
    user,
    certificate,
  }: CertificateMakerProps): Promise<{
    success: boolean;
    details: {
      username: string, email: string
    };
    document?: Document
  }> {
    try {
      const { background, images, texts, qr, language } = certificate;

      const doc = new PDFDocument({
        size: [background.size[0], background.size[1]],
      });

      const chunks: any[] = [];
      const outputStream = new PassThrough();
      doc.pipe(outputStream);

      const serialNumber = Date.now();

      // create FOLLOWER
      let follower = await this.followerRepository.findOne({
        where: { email: email.trim() ?? undefined },
      });
      if (!follower) {
        follower = this.followerRepository.create({ email, username, serialNumber });
      }

      const certificatePath = `${user.id}/certificate-${certificate.id}-${follower.serialNumber}-${serialNumber}.pdf`;

      const streamPromise = new Promise<Buffer>((resolve, reject) => {
        outputStream.on('data', (chunk) => chunks.push(chunk));
        outputStream.on('end', () => resolve(Buffer.concat(chunks)));
        outputStream.on('error', reject);
      });

      // Add content to the PDF
      if (!backgroundPdf(doc, background)) throw new Error('Background rendering failed');
      if (!imagesPdf(doc, images)) throw new Error('Image rendering failed');
      if (!textsPdf(doc, texts, language)) throw new Error('Text rendering failed');
      if (!await qrPdf(doc, certificatePath, qr)) throw new Error('QR rendering failed');

      doc.end();
      const pdfBuffer = await streamPromise;

      const document = this.documentRepository.create({
        follower,
        user,
        certificate,
        path: certificatePath
      })
      await this.documentRepository.save(document);

      user.balance -= 1;
      await this.userRepository.save(user);

      // await sendClientCertificate({
      //   lang,
      //   email,
      //   pdfBuffer,
      //   classification,
      //   username,
      //   id_card,
      //   certificateName,
      // });

      return {
        success: true,
        details: {
          username, email
        },
        document
      };

    } catch (err) {
      return {
        success: false,
        details: {
          username, email
        }
      };
    }
  }

  // GET-ALL-CERTIFICATES
  async get_certificates(lang: string, user: User, accessibility: 'private' | 'public') {
    const where: any = { accessibility };

    if (accessibility === 'private') {
      where.user = user.id;
    }

    const certificates = await this.certificateRepository.find({ where });

    const message = this.i18n.translate('common.cert.all_certificates_fetched', {
      lang,
    });
    return {
      success: true,
      message,
      certificates,
    };
  };

  // GET-ONE-CERTIFICATE
  async get_certificate(
    certId: string,
    lang: string,
    user: User,
  ) {
    const certificate = await this.certificateRepository.findOne({
      where: { id: certId },
    });
    if (!certificate) {
      throw new BadRequestException(
        this.i18n.translate('common.cert.certificate_not_found', { lang }),
      );
    }

    // Enforce access control: only owner or public
    const isOwner = certificate.user.id === user.id;
    const isPublic = certificate.accessibility === 'public';

    if (!isOwner && !isPublic) {
      throw new ForbiddenException(
        this.i18n.translate('common.cert.not_authorized_to_view', { lang }),
      );
    }

    const message = this.i18n.translate(
      'common.cert.certificate_fetched_successfully',
      { lang },
    );

    return {
      success: true,
      message,
      certificate,
    };
  }

  // MAKE-ONE-CERTIFICATE
  async make_one_certificate(body: MakeCertificateDTO, lang: string, certId: string, user: User) {
    const { email, username } = body;

    const certificate = await this.certificateRepository.findOne({ where: { id: certId } });
    if (!certificate) {
      throw new BadRequestException(
        this.i18n.translate('common.cert.certificate_not_found', { lang }),
      );
    }

    const result = await this.makeCertificate({
      email, username,
      user,
      certificate,
    })

    if (!result.success)
      throw new BadRequestException(
        this.i18n.translate('common.cert.error_creating_certificate', { lang }),
      );

    return {
      success: true,
      message: this.i18n.translate('common.cert.certificate_created_and_sent', {
        lang,
      }),
      document: result.document
    }

  };

  // MAKE MANY CERTIFICATES BY EXCEL FILE
  // export const make_many_certificates = async (req: Request, res: Response, next: NextFunction) => {
  //   const lng = req.headers["accept-language"]?.startsWith("en") ? "en" : "ar";

  //   // req: [{certificate, email, mobile, id_card, username}, {}, , , , ,]
  //   try {
  //     const { id } = req.params;
  //     const clientsData: CertificateReqProps[] = req.body;

  //     // Check the balance value
  //     const userBalance = req.user?.balance ?? 0;

  //     if (userBalance < clientsData.length)
  //       res.status(400).json({
  //         success: false,
  //         message: lng === "en"
  //           ? "Your balance is not enough to create all the provided certificates"
  //           : "رصيدك غير كافٍ لإنشاء جميع الشهادات المطلوبة"
  //       });


  //     const existedCertificate = await Certificate.findById(id)
  //     if (!existedCertificate) {
  //       res.status(404).json({
  //         success: false,
  //         message:
  //           lng === "en"
  //             ? "Certificate not found"
  //             : "الشهادة غير موجودة",
  //       });
  //       return;
  //     }

  //     let FailureResult: {
  //       id_card: string,
  //       message: string,
  //     }[] = [];

  //     // Start The Loop
  //     for (const data of clientsData) {
  //       await makeCertificate({
  //         FailureResult,
  //         lng,
  //         req, res,
  //         username: data.username,
  //         email: data.email, mobile: data.mobile,
  //         id_card: data.id_card,

  //         id, // from Params
  //         certificate: data.certificate
  //       })
  //     }

  //     if (FailureResult.length == 0) {
  //       res.status(200).json({
  //         success: true,
  //         message:
  //           lng === "en"
  //             ? "Certificates has been created and sent"
  //             : "تم إنشاء الشهادات وإرسالها",
  //       });
  //     } else {
  //       res.status(400).json({
  //         success: false,
  //         message:
  //           lng === "en"
  //             ? "There were errors creating the certificates"
  //             : "هناك اخطاء في إنشاء الشهادات",
  //         FailureResult,
  //       });
  //     }
  //   } catch (error) {
  //     next(error);
  //   }
  // };

  // ADMIN
  // CREATE-CERTIFICATE
  async create_certificate(body: CreateCertificateDTO, lang: string, user: User) {

  }

  // ADMIN
  // EDIT-CERTIFICATE

  // ADMIN
  // REMOVE-CERTIFICATE
}
