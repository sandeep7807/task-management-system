import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { AuditModule } from './audit/audit.module';
import { User } from './database/entities/user.entity';
import { Organization } from './database/entities/organization.entity';
import { Role } from './database/entities/role.entity';
import { Permission } from './database/entities/permission.entity';
import { Task } from './database/entities/task.entity';
import { AuditLog } from './database/entities/audit-log.entity';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        TypeOrmModule.forRoot({
            type: 'postgres',
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT) || 5432,
            username: process.env.DB_USERNAME || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
            database: process.env.DB_DATABASE || 'task_management',
            entities: [User, Organization, Role, Permission, Task, AuditLog],
            synchronize: true, // Set to false in production, use migrations
            logging: false,
        }),
        AuthModule,
        TasksModule,
        AuditModule,
    ],
})
export class AppModule {
    configure(consumer: import('@nestjs/common').MiddlewareConsumer) {
        consumer
            .apply((req: any, res: any, next: () => void) => {
                console.log(`[Request] ${req.method} ${req.url}`);
                console.log(`[Headers]`, JSON.stringify(req.headers));
                next();
            })
            .forRoutes('*');
    }
}
