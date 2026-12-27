
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { randomBytes } from 'node:crypto';

import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';

interface RefreshTokenPayload {
  sub: number;
  type: string;
  tokenId: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private getSecrets() {
    const accessSecret = process.env['JWT_ACCESS_SECRET'];
    const refreshSecret = process.env['JWT_REFRESH_SECRET'];

    if (!accessSecret || !refreshSecret) {
      throw new Error('JWT secrets are not configured');
    }

    return { accessSecret, refreshSecret };
  }

  private async generateTokens(user: {
    id: number;
    email: string;
    role: string;
  }) {
    const { accessSecret, refreshSecret } = this.getSecrets();

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
      },
      {
        secret: accessSecret,
        expiresIn: '15m',
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        type: 'refresh',
        tokenId: randomBytes(16).toString('hex'),
      },
      {
        secret: refreshSecret,
        expiresIn: '7d',
      },
    );

    const refreshTokenHash = await argon2.hash(refreshToken, {
      type: argon2.argon2id,
    });

    return {
      accessToken,
      refreshToken,
      refreshTokenHash,
    };
  }

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const username = dto.username.trim();

    const existingEmail = await this.prisma.db.orm.public.User
      .where({ email })
      .first();

    if (existingEmail) {
      throw new ConflictException('Email is already registered');
    }

    const existingUsername = await this.prisma.db.orm.public.User
      .where({ username })
      .first();

    if (existingUsername) {
      throw new ConflictException('Username is already taken');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
    });

    const user = await this.prisma.db.orm.public.User.create({
      email,
      username,
      name: dto.name.trim(),
      passwordHash,
    });

    return {
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    };
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();

    const user = await this.prisma.db.orm.public.User
      .where({ email })
      .first();

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await argon2.verify(
      user.passwordHash,
      dto.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = await this.generateTokens(user);

    const updatedUser = await this.prisma.db.orm.public.User
      .where({ id: user.id })
      .updateFirst({
        refreshTokenHash: tokens.refreshTokenHash,
        lastLoginAt: new Date(),
      });

    if (!updatedUser) {
      throw new UnauthorizedException('Unable to update user login');
    }

    return {
      message: 'Login successful',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      tokenType: 'Bearer',
      expiresIn: 900,
    };
  }

  async refresh(dto: RefreshTokenDto) {
    const { refreshSecret } = this.getSecrets();

    let payload: RefreshTokenPayload;

    try {
      payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        dto.refreshToken,
        { secret: refreshSecret },
      );
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (
      payload.type !== 'refresh' ||
      !Number.isInteger(payload.sub) ||
      !payload.tokenId
    ) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.prisma.db.orm.public.User
      .where({ id: payload.sub })
      .first();

    if (!user || !user.isActive || !user.refreshTokenHash) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenMatches = await argon2.verify(
      user.refreshTokenHash,
      dto.refreshToken,
    );

    if (!tokenMatches) {
      throw new UnauthorizedException('Refresh token has been revoked');
    }

    const tokens = await this.generateTokens(user);

    // Compare-and-swap: only the current refresh token can be rotated.
    const updatedUser = await this.prisma.db.orm.public.User
      .where({
        id: user.id,
        refreshTokenHash: user.refreshTokenHash,
      })
      .updateFirst({
        refreshTokenHash: tokens.refreshTokenHash,
      });

    if (!updatedUser) {
      throw new UnauthorizedException(
        'Refresh token has already been used',
      );
    }

    return {
      message: 'Token refreshed successfully',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      tokenType: 'Bearer',
      expiresIn: 900,
    };
  }

  async logout(dto: RefreshTokenDto) {
    const { refreshSecret } = this.getSecrets();

    let payload: RefreshTokenPayload;

    try {
      payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        dto.refreshToken,
        { secret: refreshSecret },
      );
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (
      payload.type !== 'refresh' ||
      !Number.isInteger(payload.sub)
    ) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.prisma.db.orm.public.User
      .where({ id: payload.sub })
      .first();

    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenMatches = await argon2.verify(
      user.refreshTokenHash,
      dto.refreshToken,
    );

    if (!tokenMatches) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const updatedUser = await this.prisma.db.orm.public.User
      .where({
        id: user.id,
        refreshTokenHash: user.refreshTokenHash,
      })
      .updateFirst({
        refreshTokenHash: null,
      });

    if (!updatedUser) {
      throw new UnauthorizedException('Refresh token is no longer valid');
    }

    return {
      message: 'Logout successful',
    };
  }
}
