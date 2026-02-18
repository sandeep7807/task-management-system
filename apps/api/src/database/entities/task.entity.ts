import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Organization } from './organization.entity';

@Entity('tasks')
export class Task {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string;

    @Column({ nullable: true })
    description: string;

    @Column({ default: 'todo' })
    status: string; // 'todo', 'in_progress', 'done'

    @Column({ default: 'work' })
    category: string; // 'work', 'personal', 'shopping', 'other'

    @Column({ default: 'medium' })
    priority: string; // 'low', 'medium', 'high'

    @Column({ default: 0 })
    order: number;

    @Column()
    userId: string;

    @ManyToOne(() => User)
    user: User;

    @Column()
    organizationId: string;

    @ManyToOne(() => Organization)
    organization: Organization;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
