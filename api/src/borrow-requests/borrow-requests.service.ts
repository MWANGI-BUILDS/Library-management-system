import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { BorrowStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto";
import { calculateFine } from "./fine-calculator";

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 1;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + LOAN_PERIOD_DAYS);

    return this.prisma.$transaction(async (transaction) => {
      const books = await transaction.book.findMany({
        where: { id: { in: dto.bookIds } },
        select: { id: true },
      });
      if (books.length !== dto.bookIds.length) {
        throw new NotFoundException("One or more selected books were not found");
      }

      return Promise.all(dto.bookIds.map((bookId) => transaction.borrowRequest.create({
        data: { userId, bookId, dueDate },
        include: { book: true },
      })));
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: { user: { select: { id: true, name: true, email: true } }, book: true },
      orderBy: { requestedAt: "desc" },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException(`Borrow request ${id} was not found`);
    if (request.status === BorrowStatus.RETURNED && dto.status !== BorrowStatus.RETURNED) {
      throw new BadRequestException("A returned borrow request cannot be reopened");
    }

    const returnedAt = dto.status === BorrowStatus.RETURNED
      ? request.returnedAt ?? new Date()
      : null;
    const fineAmount = returnedAt
      ? calculateFine(request.dueDate, returnedAt, FINE_RATE_PER_DAY)
      : new Prisma.Decimal(0);

    return this.prisma.borrowRequest.update({
      where: { id },
      data: { status: dto.status, returnedAt, fineAmount },
      include: { user: { select: { id: true, name: true, email: true } }, book: true },
    });
  }
}
