import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateGenreDto } from "./dto/create-genre.dto";
import { UpdateGenreDto } from "./dto/update-genre.dto";

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateGenreDto) {
    const slug = dto.slug ?? this.slugify(dto.name);
    if (!slug) {
      throw new BadRequestException("Provide a slug when the genre name has no ASCII letters or numbers");
    }
    return this.prisma.genre.create({
      data: { ...dto, slug },
    }).catch((error: unknown) => this.handlePrismaError(error));
  }

  findAll() {
    return this.prisma.genre.findMany({ orderBy: { name: "asc" } });
  }

  async findOne(id: number) {
    const genre = await this.prisma.genre.findUnique({ where: { id }, include: { books: true } });
    if (!genre) {
      throw new NotFoundException(`Genre ${id} was not found`);
    }
    return genre;
  }

  update(id: number, dto: UpdateGenreDto) {
    return this.prisma.genre.update({ where: { id }, data: dto })
      .catch((error: unknown) => this.handlePrismaError(error));
  }

  remove(id: number) {
    return this.prisma.genre.delete({ where: { id } })
      .catch((error: unknown) => this.handlePrismaError(error));
  }

  private slugify(name: string): string {
    return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  private handlePrismaError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new NotFoundException("Genre was not found");
      }
      if (error.code === "P2002") {
        throw new ConflictException("A genre with that name or slug already exists");
      }
      if (error.code === "P2003") {
        throw new ConflictException("Cannot delete a genre that still has books");
      }
    }
    throw error;
  }
}
