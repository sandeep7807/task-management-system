import { DataSource } from 'typeorm';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
import * as bcrypt from 'bcrypt';

export async function seedDatabase(dataSource: DataSource) {
    console.log('🌱 Seeding database...');

    const permissionRepo = dataSource.getRepository(Permission);
    const roleRepo = dataSource.getRepository(Role);
    const orgRepo = dataSource.getRepository(Organization);
    const userRepo = dataSource.getRepository(User);

    // Create Permissions
    const permissions = [
        { name: 'task:create', resource: 'task', action: 'create' },
        { name: 'task:read', resource: 'task', action: 'read' },
        { name: 'task:update', resource: 'task', action: 'update' },
        { name: 'task:delete', resource: 'task', action: 'delete' },
        { name: 'audit:read', resource: 'audit', action: 'read' },
    ];

    const savedPermissions = [];
    for (const perm of permissions) {
        const existing = await permissionRepo.findOne({ where: { name: perm.name } });
        if (!existing) {
            savedPermissions.push(await permissionRepo.save(perm));
        } else {
            savedPermissions.push(existing);
        }
    }

    // Create Roles
    const ownerRole = await roleRepo.findOne({ where: { name: 'Owner' } });
    if (!ownerRole) {
        const owner = roleRepo.create({
            name: 'Owner',
            permissions: savedPermissions, // All permissions
        });
        await roleRepo.save(owner);
        console.log('✓ Created Owner role');
    }

    const adminRole = await roleRepo.findOne({ where: { name: 'Admin' } });
    if (!adminRole) {
        const admin = roleRepo.create({
            name: 'Admin',
            permissions: savedPermissions.filter((p) => p.resource !== 'audit'),
        });
        await roleRepo.save(admin);
        console.log('✓ Created Admin role');
    }

    const viewerRole = await roleRepo.findOne({ where: { name: 'Viewer' } });
    if (!viewerRole) {
        const viewer = roleRepo.create({
            name: 'Viewer',
            permissions: savedPermissions.filter((p) => p.action === 'read' || p.action === 'create'),
        });
        await roleRepo.save(viewer);
        console.log('✓ Created Viewer role');
    }

    // Create Organizations
    const parentOrg = await orgRepo.findOne({ where: { name: 'Acme Corp' } });
    let savedParentOrg;
    if (!parentOrg) {
        savedParentOrg = await orgRepo.save({ name: 'Acme Corp' });
        console.log('✓ Created parent organization');
    } else {
        savedParentOrg = parentOrg;
    }

    const childOrg = await orgRepo.findOne({ where: { name: 'Acme Engineering' } });
    if (!childOrg) {
        await orgRepo.save({
            name: 'Acme Engineering',
            parentId: savedParentOrg.id,
        });
        console.log('✓ Created child organization');
    }

    // Create Test Users
    const roles = await roleRepo.find();
    const ownerRoleId = roles.find((r) => r.name === 'Owner')?.id;
    const adminRoleId = roles.find((r) => r.name === 'Admin')?.id;
    const viewerRoleId = roles.find((r) => r.name === 'Viewer')?.id;

    const testUsers = [
        {
            email: 'owner@acme.com',
            password: 'password123',
            roleId: ownerRoleId,
            organizationId: savedParentOrg.id,
        },
        {
            email: 'admin@acme.com',
            password: 'password123',
            roleId: adminRoleId,
            organizationId: savedParentOrg.id,
        },
        {
            email: 'viewer@acme.com',
            password: 'password123',
            roleId: viewerRoleId,
            organizationId: savedParentOrg.id,
        },
    ];

    for (const userData of testUsers) {
        const existing = await userRepo.findOne({ where: { email: userData.email } });
        if (!existing) {
            const user = userRepo.create(userData);
            await userRepo.save(user);
            console.log(`✓ Created test user: ${userData.email}`);
        }
    }

    console.log('✅ Database seeding completed!');
}
