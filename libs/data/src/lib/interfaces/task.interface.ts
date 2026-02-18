export interface ITask {
    id: string;
    title: string;
    description?: string;
    status: TaskStatus;
    category: TaskCategory;
    priority: TaskPriority;
    userId: string;
    organizationId: string;
    order: number;
    createdAt: Date;
    updatedAt: Date;
}

export enum TaskStatus {
    TODO = 'todo',
    IN_PROGRESS = 'in_progress',
    DONE = 'done',
}

export enum TaskCategory {
    WORK = 'work',
    PERSONAL = 'personal',
    SHOPPING = 'shopping',
    OTHER = 'other',
}

export enum TaskPriority {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
}
