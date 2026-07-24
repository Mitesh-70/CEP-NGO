import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err: any, user: any, info: any) {
    // If there is a valid user, return it; otherwise, return null.
    // We ignore errors since this guard is optional.
    return user;
  }
}
