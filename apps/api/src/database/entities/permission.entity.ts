import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('permissions')
export class Permission {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    resource: string; // 'task', 'user', 'audit'

    @Column()
    action: string; // 'create', 'read', 'update', 'delete'

    @Column({ unique: true })
    name: string; // 'task:create', 'task:read', etc.
}
