import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { seedDatabase } from './seeds/seed';
import { User } from './entities/user.entity';
import { Organization } from './entities/organization.entity';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { Task } from './entities/task.entity';
import { AuditLog } from './entities/audit-log.entity';

// Load environment variables from .env file
dotenv.config();

const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'task_management',
    entities: [User, Organization, Role, Permission, Task, AuditLog],
    synchronize: true,
});

async function runSeed() {
    try {
        await AppDataSource.initialize();
        console.log('Database connection established');

        await seedDatabase(AppDataSource);

        await AppDataSource.destroy();
        console.log('Database connection closed');
        process.exit(0);
    } catch (error) {
        console.error('Error during seeding:', error);
        process.exit(1);
    }
}

runSeed();
