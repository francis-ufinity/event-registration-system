import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Event } from "../events/event.entity";

@Entity()
export class Registration {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  eventId: string;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column({ nullable: true })
  phone: string;

  @CreateDateColumn()
  registeredAt: Date;

  @ManyToOne(() => Event, (e) => e.registrations, { onDelete: "CASCADE" })
  @JoinColumn({ name: "eventId" })
  event: Event;
}
