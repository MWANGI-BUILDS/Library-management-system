import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookDto } from "./dto/create-book.dto";
import { FindBooksQueryDto } from "./dto/find-books-query.dto";
import { UpdateBookDto } from "./dto/update-book.dto";

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBookDto) {
    const data: Prisma.BookCreateInput = {
      title: dto.title,
      author: dto.author,
      isbn: dto.isbn,
      description: dto.description ?? `${dto.title} by ${dto.author}.`,
      coverImage: dto.coverImage,
      publishedYear: dto.publishedYear,
      totalCopies: dto.totalCopies,
      availableCopies: dto.totalCopies,
      genre: { connect: { id: dto.genreId } },
    };
    return this.prisma.book.create({ data, include: { genre: true } })
      .catch((error: unknown) => this.handlePrismaError(error));
  }

  async findAll(query: FindBooksQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const where: Prisma.BookWhereInput = {};
    if (query.genreId !== undefined) {
      where.genreId = query.genreId;
    }
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: "insensitive" } },
        { author: { contains: query.search, mode: "insensitive" } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        include: { genre: true },
        orderBy: { title: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({ where: { id }, include: { genre: true } });
    if (!book) {
      throw new NotFoundException(`Book ${id} was not found`);
    }
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const existing = await transaction.book.findUnique({ where: { id } });
        if (!existing) {
          throw new NotFoundException(`Book ${id} was not found`);
        }

        const data: Prisma.BookUpdateInput = {
          title: dto.title,
          author: dto.author,
          isbn: dto.isbn,
          description: dto.description,
          coverImage: dto.coverImage,
          publishedYear: dto.publishedYear,
          genre: dto.genreId === undefined ? undefined : { connect: { id: dto.genreId } },
        };
        if (dto.totalCopies !== undefined) {
          const checkedOutCopies = existing.totalCopies - existing.availableCopies;
          if (dto.totalCopies < checkedOutCopies) {
            throw new ConflictException("totalCopies cannot be less than the number of checked-out copies");
          }
          data.totalCopies = dto.totalCopies;
          data.availableCopies = dto.totalCopies - checkedOutCopies;
        }
        return transaction.book.update({ where: { id }, data, include: { genre: true } });
      });
    } catch (error: unknown) {
      return this.handlePrismaError(error);
    }
  }

  remove(id: number) {
    return this.prisma.book.delete({ where: { id } })
      .catch((error: unknown) => this.handlePrismaError(error));
  }

  private handlePrismaError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new NotFoundException("Book or related genre was not found");
      }
      if (error.code === "P2002") {
        throw new ConflictException("A book with that ISBN already exists");
      }
      if (error.code === "P2003") {
        throw new ConflictException("The selected genre does not exist");
      }
    }
    throw error;
  }
}
