import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../database/entities/audit-log.entity';

interface LogEntry {
    userId: string;
    action: string;
    resource: string;
    resourceId?: string;
    metadata?: Record<string, any>;
}

@Injectable()
export class AuditService {
    constructor(
        @InjectRepository(AuditLog)
        private auditLogRepository: Repository<AuditLog>,
    ) { }

    async log(entry: LogEntry): Promise<void> {
        const auditLog = this.auditLogRepository.create(entry);
        await this.auditLogRepository.save(auditLog);
    }

    async findAll(user: any): Promise<AuditLog[]> {
        // Only Owners and Admins can view audit logs
        if (user.role.name === 'Viewer') {
            return [];
        }

        const query = this.auditLogRepository
            .createQueryBuilder('audit')
            .leftJoinAndSelect('audit.user', 'user')
            .leftJoinAndSelect('user.organization', 'organization');

        if (user.role.name === 'Admin') {
            // Admins see logs for their organization
            query.where('user.organizationId = :orgId', {
                orgId: user.organizationId,
            });
        }
        // Owners see all logs (or could be scoped to their org hierarchy)

        return query.orderBy('audit.timestamp', 'DESC').limit(100).getMany();
    }
}
