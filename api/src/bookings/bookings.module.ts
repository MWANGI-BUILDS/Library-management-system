import { Module } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { BookingsController } from "./bookings.controller";
import { BookingsService } from "./bookings.service";

@Module({
  controllers: [BookingsController],
  providers: [BookingsService, JwtAuthGuard, RolesGuard],
})
export class BookingsModule {}
