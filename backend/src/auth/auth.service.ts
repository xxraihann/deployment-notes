import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AuthDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(private users: UsersService, private jwt: JwtService) {}

  async register(dto: AuthDto) {
    const existing = await this.users.findByEmail(dto.email);
    if (existing) throw new ConflictException('Email sudah terdaftar');

    // Hash password dengan bcrypt (salt otomatis, 10 rounds)
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.users.create(dto.email, hash);
    return { id: user.id, email: user.email };
  }

  async login(dto: AuthDto) {
    const user = await this.users.findByEmail(dto.email);
    // Pesan error sama untuk email salah / password salah agar tidak membocorkan info
    const ok = user && (await bcrypt.compare(dto.password, user.password));
    if (!ok) throw new UnauthorizedException('Email atau password salah');

    // Terbitkan JWT: sub = id user
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email });
    return { accessToken };
  }
}
