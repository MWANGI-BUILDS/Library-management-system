import { BadRequestException, ConflictException, Injectable } from "@nestjs/common";
import { BookingStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: "asc" } });
  }

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.endAt <= dto.startAt) {
      throw new BadRequestException("endAt must be later than startAt");
    }
    if (dto.startAt <= new Date()) {
      throw new BadRequestException("Bookings must start in the future");
    }

    try {
      return await this.prisma.$transaction(async (transaction) => {
        const space = await transaction.space.findUnique({ where: { id: dto.spaceId } });
        if (!space) throw new BadRequestException("The selected space does not exist");

        const conflict = await transaction.booking.findFirst({
          where: {
            spaceId: dto.spaceId,
            status: { not: BookingStatus.CANCELLED },
            startAt: { lt: dto.endAt },
            endAt: { gt: dto.startAt },
          },
        });
        if (conflict) throw new ConflictException("The selected space is already booked for that time");

        return transaction.booking.create({
          data: { userId, spaceId: dto.spaceId, startAt: dto.startAt, endAt: dto.endAt },
          include: { space: true },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
        throw new ConflictException("The selected space was booked concurrently; please try another time");
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        space: true,
      },
      orderBy: { startAt: "asc" },
    });
  }
}
