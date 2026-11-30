import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { BooksModule } from "./books/books.module";
import { BookingsModule } from "./bookings/bookings.module";
import { BorrowRequestsModule } from "./borrow-requests/borrow-requests.module";
import { GenresModule } from "./genres/genres.module";
import { PrismaModule } from "./prisma/prisma.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [PrismaModule, AuthModule, BooksModule, BookingsModule, BorrowRequestsModule, GenresModule, UsersModule],
})
export class AppModule {}
