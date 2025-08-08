import { Matches } from 'class-validator';

export class CheckIdDTO {
  @Matches(/^\d{9,12}$/, {
    message: 'ID card must only contain digits and between 9 and 12 characters',
  })
  idCard: string;
}
