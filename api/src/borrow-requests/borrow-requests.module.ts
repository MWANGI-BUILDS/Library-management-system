import { Module } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { BorrowRequestsController } from "./borrow-requests.controller";
import { BorrowRequestsService } from "./borrow-requests.service";

@Module({
  controllers: [BorrowRequestsController],
  providers: [BorrowRequestsService, JwtAuthGuard, RolesGuard],
})
export class BorrowRequestsModule {}
