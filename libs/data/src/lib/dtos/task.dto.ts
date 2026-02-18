import { IsString, IsOptional, IsEnum, IsInt } from 'class-validator';
import { TaskStatus, TaskCategory, TaskPriority } from '../interfaces/task.interface';

export class CreateTaskDto {
    @IsString()
    title!: string;
    
    @IsOptional()
    @IsString()
    description?: string;
    
    @IsEnum(TaskStatus)
    status!: TaskStatus;
    
    @IsEnum(TaskCategory)
    category!: TaskCategory;
    
    @IsEnum(TaskPriority)
    priority!: TaskPriority;
}

export class UpdateTaskDto {
    @IsOptional()
    @IsString()
    title?: string;
    
    @IsOptional()
    @IsString()
    description?: string;
    
    @IsOptional()
    @IsEnum(TaskStatus)
    status?: TaskStatus;
    
    @IsOptional()
    @IsEnum(TaskCategory)
    category?: TaskCategory;
    
    @IsOptional()
    @IsEnum(TaskPriority)
    priority?: TaskPriority;
    
    @IsOptional()
    @IsInt()
    order?: number;
}

export class TaskResponseDto {
    id!: string;
    title!: string;
    description?: string;
    status!: TaskStatus;
    category!: TaskCategory;
    priority!: TaskPriority;
    userId!: string;
    organizationId!: string;
    order!: number;
    createdAt!: Date;
    updatedAt!: Date;
}
