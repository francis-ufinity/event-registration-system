import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { RegistrationsService } from "./registrations.service";
import { CreateRegistrationDto } from "./dto/create-registration.dto";

@Controller()
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Get("events/:eventId/registrations")
  findByEvent(@Param("eventId") eventId: string) {
    return this.registrationsService.findByEvent(eventId);
  }

  @Post("events/:eventId/registrations")
  register(
    @Param("eventId") eventId: string,
    @Body() dto: CreateRegistrationDto,
  ) {
    return this.registrationsService.create(eventId, dto);
  }

  @Delete("registrations/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  cancel(@Param("id") id: string) {
    return this.registrationsService.remove(id);
  }
}
