import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from "typeorm";
import { Registration } from "../registrations/registration.entity";

@Entity()
export class Event {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  name: string;

  @Column()
  dateTime: string;

  @Column()
  address: string;

  @Column()
  registrationDeadline: string;

  @Column()
  handler: string;

  @Column()
  capacity: number;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Registration, (r) => r.event, { cascade: true })
  registrations: Registration[];

  /** Populated dynamically by loadRelationCountAndMap — not a DB column. */
  registrationCount?: number;
}
