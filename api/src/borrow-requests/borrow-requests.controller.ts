import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto";
import { BorrowRequestsService } from "./borrow-requests.service";

interface AuthenticatedRequest {
  user: { userId: number };
}

@Controller("borrow-requests")
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateBorrowRequestDto) {
    return this.borrowRequestsService.create(request.user.userId, dto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles("LIBRARIAN")
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Patch(":id")
  @UseGuards(RolesGuard)
  @Roles("LIBRARIAN")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.update(id, dto);
  }
}
