import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EventsModule } from "./events/events.module";
import { RegistrationsModule } from "./registrations/registrations.module";

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "better-sqlite3",
      database: "data.sqlite",
      entities: [__dirname + "/**/*.entity{.ts,.js}"],
      synchronize: true, // auto-creates / migrates tables in dev
    }),
    EventsModule,
    RegistrationsModule,
  ],
})
export class AppModule {}
