import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Event } from "./event.entity";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly eventsRepo: Repository<Event>,
  ) {}

  /** Returns all events with a registrationCount (no full registrant data). */
  findAll(): Promise<Event[]> {
    return this.eventsRepo
      .createQueryBuilder("event")
      .loadRelationCountAndMap("event.registrationCount", "event.registrations")
      .orderBy("event.createdAt", "DESC")
      .getMany();
  }

  /** Returns a single event with its full registrations list. */
  async findOne(id: string): Promise<Event> {
    const event = await this.eventsRepo.findOne({
      where: { id },
      relations: ["registrations"],
      order: { registrations: { registeredAt: "ASC" } },
    });
    if (!event) throw new NotFoundException(`Event '${id}' not found.`);
    return event;
  }

  async create(dto: CreateEventDto): Promise<Event> {
    const event = this.eventsRepo.create(dto);
    return this.eventsRepo.save(event);
  }

  async update(id: string, dto: UpdateEventDto): Promise<Event> {
    const event = await this.findOne(id);
    Object.assign(event, dto);
    return this.eventsRepo.save(event);
  }

  async remove(id: string): Promise<void> {
    const event = await this.findOne(id);
    await this.eventsRepo.remove(event);
  }
}
