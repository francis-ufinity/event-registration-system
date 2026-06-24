import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Registration } from "./registration.entity";
import { EventsService } from "../events/events.service";
import { CreateRegistrationDto } from "./dto/create-registration.dto";

@Injectable()
export class RegistrationsService {
  constructor(
    @InjectRepository(Registration)
    private readonly registrationsRepo: Repository<Registration>,
    private readonly eventsService: EventsService,
  ) {}

  async findByEvent(eventId: string): Promise<Registration[]> {
    await this.eventsService.findOne(eventId); // 404 if event missing
    return this.registrationsRepo.find({
      where: { eventId },
      order: { registeredAt: "ASC" },
    });
  }

  async create(
    eventId: string,
    dto: CreateRegistrationDto,
  ): Promise<Registration> {
    const event = await this.eventsService.findOne(eventId);

    if (new Date(event.registrationDeadline) <= new Date()) {
      throw new BadRequestException("Registration deadline has passed.");
    }

    const count = await this.registrationsRepo.count({ where: { eventId } });
    if (count >= event.capacity) {
      throw new BadRequestException("Event is at full capacity.");
    }

    const normalizedEmail = dto.email.trim().toLowerCase();
    const duplicate = await this.registrationsRepo.findOne({
      where: { eventId, email: normalizedEmail },
    });
    if (duplicate) {
      throw new ConflictException(
        "This email is already registered for this event.",
      );
    }

    const registration = this.registrationsRepo.create({
      ...dto,
      email: normalizedEmail,
      eventId,
    });
    return this.registrationsRepo.save(registration);
  }

  async remove(id: string): Promise<void> {
    const reg = await this.registrationsRepo.findOne({ where: { id } });
    if (!reg) throw new NotFoundException(`Registration '${id}' not found.`);
    await this.registrationsRepo.remove(reg);
  }
}
