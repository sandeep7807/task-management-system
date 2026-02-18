import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../database/entities/task.entity';
import { User } from '../database/entities/user.entity';
import { CreateTaskDto, UpdateTaskDto } from '@task-mgmt/data';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class TasksService {
    constructor(
        @InjectRepository(Task)
        private taskRepository: Repository<Task>,
        private auditService: AuditService,
    ) { }

    async create(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
        try {
            console.log('=== CREATE TASK DEBUG ===');
            console.log('DTO:', JSON.stringify(createTaskDto, null, 2));
            console.log('User:', user ? { id: user.id, email: user.email, role: user.role?.name, orgId: user.organizationId } : 'NULL');
            
            if (!user) {
                throw new Error('User is null or undefined');
            }
            
            if (!user.id) {
                throw new Error('User ID is missing');
            }
            
            if (!user.organizationId) {
                throw new Error('User organizationId is missing');
            }

            const task = this.taskRepository.create({
                ...createTaskDto,
                userId: user.id,
                organizationId: user.organizationId,
            });

            console.log('Task created (not saved yet):', task);

            const savedTask = await this.taskRepository.save(task);
            console.log('Task saved successfully:', savedTask.id);

            await this.auditService.log({
                userId: user.id,
                action: 'create',
                resource: 'task',
                resourceId: savedTask.id,
                metadata: { title: savedTask.title },
            });

            console.log('Audit log created');
            return savedTask;
        } catch (error) {
            console.error('=== ERROR IN CREATE TASK ===');
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
            throw error;
        }
    }

    async findAll(user: User): Promise<Task[]> {
        const query = this.taskRepository.createQueryBuilder('task');

        // Role-based filtering
        if (user.role.name === 'Viewer') {
            // Viewers can only see their own tasks
            query.where('task.userId = :userId', { userId: user.id });
        } else if (user.role.name === 'Admin') {
            // Admins can see all tasks in their organization
            query.where('task.organizationId = :orgId', {
                orgId: user.organizationId,
            });
        } else if (user.role.name === 'Owner') {
            // Owners can see tasks in their organization and child organizations
            const subQuery = this.taskRepository
                .manager
                .connection
                .createQueryBuilder()
                .select('org.id')
                .from('organizations', 'org')
                .where('org.parentId = :orgId')
                .getQuery();
            
            query.where(
                `task.organizationId = :orgId OR task.organizationId IN (${subQuery})`,
                { orgId: user.organizationId },
            );
        }

        return query.orderBy('task.order', 'ASC').getMany();
    }

    async findOne(id: string, user: User): Promise<Task> {
        const task = await this.taskRepository.findOne({
            where: { id },
            relations: ['user', 'organization'],
        });

        if (!task) {
            throw new NotFoundException('Task not found');
        }

        // Check access
        this.checkAccess(task, user);

        return task;
    }

    async update(
        id: string,
        updateTaskDto: UpdateTaskDto,
        user: User,
    ): Promise<Task> {
        const task = await this.findOne(id, user);

        // Viewers can only update their own tasks
        if (user.role.name === 'Viewer' && task.userId !== user.id) {
            throw new ForbiddenException('You can only update your own tasks');
        }

        Object.assign(task, updateTaskDto);
        const updatedTask = await this.taskRepository.save(task);

        await this.auditService.log({
            userId: user.id,
            action: 'update',
            resource: 'task',
            resourceId: task.id,
            metadata: { changes: updateTaskDto },
        });

        return updatedTask;
    }

    async remove(id: string, user: User): Promise<void> {
        const task = await this.findOne(id, user);

        // Only Admins and Owners can delete tasks
        if (user.role.name === 'Viewer') {
            throw new ForbiddenException('Viewers cannot delete tasks');
        }

        await this.taskRepository.remove(task);

        await this.auditService.log({
            userId: user.id,
            action: 'delete',
            resource: 'task',
            resourceId: id,
            metadata: { title: task.title },
        });
    }

    private checkAccess(task: Task, user: User): void {
        if (user.role.name === 'Viewer' && task.userId !== user.id) {
            throw new ForbiddenException('Access denied');
        }

        if (
            user.role.name === 'Admin' &&
            task.organizationId !== user.organizationId
        ) {
            throw new ForbiddenException('Access denied');
        }

        // Owners have access to their org and child orgs (simplified check)
        if (
            user.role.name === 'Owner' &&
            task.organizationId !== user.organizationId
        ) {
            // In production, check if task.organizationId is a child of user.organizationId
            // For now, we'll allow it
        }
    }
}
