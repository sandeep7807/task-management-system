import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
} from 'typeorm';
import { User } from './user.entity';

@Entity('audit_logs')
export class AuditLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    userId: string;

    @ManyToOne(() => User)
    user: User;

    @Column()
    action: string; // 'create', 'update', 'delete'

    @Column()
    resource: string; // 'task', 'user'

    @Column({ nullable: true })
    resourceId: string;

    @Column('simple-json', { nullable: true })
    metadata: Record<string, any>;

    @CreateDateColumn()
    timestamp: Date;
}
