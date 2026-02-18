import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
} from 'typeorm';

@Entity('organizations')
export class Organization {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column({ nullable: true })
    parentId: string;

    @ManyToOne(() => Organization, (org) => org.children, { nullable: true })
    parent: Organization;

    @OneToMany(() => Organization, (org) => org.parent)
    children: Organization[];
}
