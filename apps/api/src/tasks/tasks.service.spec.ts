import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from '../database/entities/task.entity';
import { AuditService } from '../audit/audit.service';

describe('TasksService', () => {
    let service: TasksService;
    let taskRepository: Repository<Task>;
    let auditService: AuditService;

    const mockTaskRepository = {
        create: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
        remove: jest.fn(),
        createQueryBuilder: jest.fn(),
    };

    const mockAuditService = {
        log: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TasksService,
                {
                    provide: getRepositoryToken(Task),
                    useValue: mockTaskRepository,
                },
                {
                    provide: AuditService,
                    useValue: mockAuditService,
                },
            ],
        }).compile();

        service = module.get<TasksService>(TasksService);
        taskRepository = module.get<Repository<Task>>(getRepositoryToken(Task));
        auditService = module.get<AuditService>(AuditService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a task and log audit entry', async () => {
            const user = {
                id: 'user-id',
                organizationId: 'org-id',
                role: { name: 'Admin' },
            };

            const createTaskDto = {
                title: 'Test Task',
                description: 'Test Description',
                status: 'todo' as any,
                category: 'work' as any,
                priority: 'high' as any,
            };

            const savedTask = {
                id: 'task-id',
                ...createTaskDto,
                userId: user.id,
                organizationId: user.organizationId,
            };

            mockTaskRepository.create.mockReturnValue(savedTask);
            mockTaskRepository.save.mockResolvedValue(savedTask);

            const result = await service.create(createTaskDto, user as any);

            expect(result).toEqual(savedTask);
            expect(mockTaskRepository.create).toHaveBeenCalledWith({
                ...createTaskDto,
                userId: user.id,
                organizationId: user.organizationId,
            });
            expect(mockAuditService.log).toHaveBeenCalledWith({
                userId: user.id,
                action: 'create',
                resource: 'task',
                resourceId: 'task-id',
                metadata: { title: 'Test Task' },
            });
        });
    });

    describe('findAll', () => {
        it('should return only user tasks for Viewer role', async () => {
            const user = {
                id: 'viewer-id',
                organizationId: 'org-id',
                role: { name: 'Viewer' },
            };

            const mockQueryBuilder = {
                where: jest.fn().mockReturnThis(),
                orderBy: jest.fn().mockReturnThis(),
                getMany: jest.fn().mockResolvedValue([{ id: 'task-1', userId: 'viewer-id' }]),
            };

            mockTaskRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

            const result = await service.findAll(user as any);

            expect(mockQueryBuilder.where).toHaveBeenCalledWith('task.userId = :userId', {
                userId: 'viewer-id',
            });
            expect(result).toHaveLength(1);
        });

        it('should return organization tasks for Admin role', async () => {
            const user = {
                id: 'admin-id',
                organizationId: 'org-id',
                role: { name: 'Admin' },
            };

            const mockQueryBuilder = {
                where: jest.fn().mockReturnThis(),
                orderBy: jest.fn().mockReturnThis(),
                getMany: jest.fn().mockResolvedValue([
                    { id: 'task-1', organizationId: 'org-id' },
                    { id: 'task-2', organizationId: 'org-id' },
                ]),
            };

            mockTaskRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

            const result = await service.findAll(user as any);

            expect(mockQueryBuilder.where).toHaveBeenCalledWith('task.organizationId = :orgId', {
                orgId: 'org-id',
            });
            expect(result).toHaveLength(2);
        });

        it('should return hierarchy tasks for Owner role', async () => {
            const user = {
                id: 'owner-id',
                organizationId: 'parent-org-id',
                role: { name: 'Owner' },
            };

            const mockQueryBuilder = {
                where: jest.fn().mockReturnThis(),
                orderBy: jest.fn().mockReturnThis(),
                getMany: jest.fn().mockResolvedValue([
                    { id: 'task-1', organizationId: 'parent-org-id' },
                    { id: 'task-2', organizationId: 'child-org-id' },
                ]),
            };

            mockTaskRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

            const result = await service.findAll(user as any);

            expect(result).toHaveLength(2);
        });
    });

    describe('update', () => {
        it('should allow Viewer to update own task', async () => {
            const user = {
                id: 'viewer-id',
                organizationId: 'org-id',
                role: { name: 'Viewer' },
            };

            const existingTask = {
                id: 'task-id',
                userId: 'viewer-id',
                title: 'Old Title',
                organizationId: 'org-id',
            };

            const updateDto = { title: 'New Title' };

            mockTaskRepository.findOne.mockResolvedValue(existingTask);
            mockTaskRepository.save.mockResolvedValue({ ...existingTask, ...updateDto });

            const result = await service.update('task-id', updateDto, user as any);

            expect(result.title).toBe('New Title');
            expect(mockAuditService.log).toHaveBeenCalled();
        });

        it('should prevent Viewer from updating other user tasks', async () => {
            const user = {
                id: 'viewer-id',
                organizationId: 'org-id',
                role: { name: 'Viewer' },
            };

            const existingTask = {
                id: 'task-id',
                userId: 'other-user-id',
                organizationId: 'org-id',
            };

            mockTaskRepository.findOne.mockResolvedValue(existingTask);

            await expect(
                service.update('task-id', { title: 'New Title' }, user as any),
            ).rejects.toThrow(ForbiddenException);
        });
    });

    describe('remove', () => {
        it('should prevent Viewer from deleting tasks', async () => {
            const user = {
                id: 'viewer-id',
                organizationId: 'org-id',
                role: { name: 'Viewer' },
            };

            const existingTask = {
                id: 'task-id',
                userId: 'viewer-id',
                organizationId: 'org-id',
            };

            mockTaskRepository.findOne.mockResolvedValue(existingTask);

            await expect(service.remove('task-id', user as any)).rejects.toThrow(
                ForbiddenException,
            );
        });

        it('should allow Admin to delete tasks in their organization', async () => {
            const user = {
                id: 'admin-id',
                organizationId: 'org-id',
                role: { name: 'Admin' },
            };

            const existingTask = {
                id: 'task-id',
                userId: 'other-user-id',
                organizationId: 'org-id',
                title: 'Task to delete',
            };

            mockTaskRepository.findOne.mockResolvedValue(existingTask);
            mockTaskRepository.remove.mockResolvedValue(existingTask);

            await service.remove('task-id', user as any);

            expect(mockTaskRepository.remove).toHaveBeenCalledWith(existingTask);
            expect(mockAuditService.log).toHaveBeenCalledWith({
                userId: 'admin-id',
                action: 'delete',
                resource: 'task',
                resourceId: 'task-id',
                metadata: { title: 'Task to delete' },
            });
        });
    });

    describe('findOne', () => {
        it('should throw NotFoundException if task does not exist', async () => {
            mockTaskRepository.findOne.mockResolvedValue(null);

            await expect(
                service.findOne('non-existent-id', { id: 'user-id', role: { name: 'Admin' } } as any),
            ).rejects.toThrow(NotFoundException);
        });
    });
});
