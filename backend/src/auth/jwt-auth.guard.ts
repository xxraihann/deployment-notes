import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Guard: tanpa token / token tidak valid / kedaluwarsa -> otomatis 401 Unauthorized
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
