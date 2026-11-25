import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Prisma, Role } from "@prisma/client";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    this.validatePasswordLength(dto.password);
    const password = await bcrypt.hash(dto.password, 12);
    try {
      const user = await this.prisma.user.create({
        data: { name: dto.name, email: dto.email.toLowerCase(), password, role: Role.PATRON },
      });
      return this.createAuthResponse(user);
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("An account with that email already exists");
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    this.validatePasswordLength(dto.password);
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException("Invalid email or password");
    }
    return this.createAuthResponse(user);
  }

  private validatePasswordLength(password: string): void {
    if (Buffer.byteLength(password, "utf8") > 72) {
      throw new BadRequestException("Password must be no more than 72 bytes when encoded as UTF-8");
    }
  }

  private async createAuthResponse(user: {
    id: number;
    name: string;
    email: string;
    role: Role;
  }) {
    const access_token = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    return {
      access_token,
      token_type: "Bearer",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}
