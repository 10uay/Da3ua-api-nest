// src/common/interfaces/request-with-user.interface.ts
import { Request } from 'express';
import { User } from 'src/common/entities/user.entity';

export interface RequestWithUser extends Request {
  user: User;
}
