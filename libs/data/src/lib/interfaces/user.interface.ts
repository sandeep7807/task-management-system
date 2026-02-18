export interface IUser {
  id: string;
  email: string;
  organizationId: string;
  roleId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserWithRole extends IUser {
  role: IRole;
  organization: IOrganization;
}

export interface IRole {
  id: string;
  name: 'Owner' | 'Admin' | 'Viewer';
  permissions: IPermission[];
}

export interface IPermission {
  id: string;
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete';
}

export interface IOrganization {
  id: string;
  name: string;
  parentId?: string;
  parent?: IOrganization;
  children?: IOrganization[];
}
