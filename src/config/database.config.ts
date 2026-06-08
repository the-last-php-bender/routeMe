import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';

@Injectable()
export class DatabaseConfig implements TypeOrmOptionsFactory {
  constructor(private readonly configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    return {
      type: 'postgres',
      host: this.configService.get<string>('SUPABASE_DB_HOST'),
      port: parseInt(this.configService.get<string>('SUPABASE_DB_PORT') ?? '5432', 10),
      username: this.configService.get<string>('SUPABASE_DB_USER'),
      password: this.configService.get<string>('SUPABASE_DB_PASSWORD'),
      database: this.configService.get<string>('SUPABASE_DB_NAME'),
      ssl: { rejectUnauthorized: false },
      synchronize: this.configService.get<string>('NODE_ENV') === 'development',
      autoLoadEntities: true,
      logging: this.configService.get<string>('NODE_ENV') === 'development',
      extra: { max: 10 },
    } as TypeOrmModuleOptions;
  }
}
