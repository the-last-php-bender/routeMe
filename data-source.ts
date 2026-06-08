import 'dotenv/config';
import { DataSource } from 'typeorm';

const isProduction = process.env.NODE_ENV === 'production';

const entities = isProduction ? ['dist/**/*.entity.js'] : ['src/**/*.entity.ts'];
const migrations = isProduction ? ['dist/migrations/*.js'] : ['src/migrations/*.ts'];

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.SUPABASE_DB_HOST,
  port: parseInt(process.env.SUPABASE_DB_PORT ?? '5432', 10),
  username: process.env.SUPABASE_DB_USER,
  password: process.env.SUPABASE_DB_PASSWORD,
  database: process.env.SUPABASE_DB_NAME,
  ssl: { rejectUnauthorized: false },
  synchronize: false,
  logging: false,
  entities,
  migrations,
  migrationsTableName: 'typeorm_migrations',
});

export default dataSource;
