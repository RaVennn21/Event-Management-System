import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    // Dummy implementation: assume user is authenticated and attached to request
    if (!request.user) {
      request.user = { id: 'dummy-user-id', roles: ['Customer'] };
    }
    return true;
  }
}
