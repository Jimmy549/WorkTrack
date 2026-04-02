/**
 * Application-level RBAC roles.
 * - admin   : Company owner / full access
 * - manager : Can manage projects, tasks, and view all team reports
 * - employee: Can only track their own time and view their own reports
 */
export enum Role {
  Admin = 'admin',
  Manager = 'manager',
  Employee = 'employee',
}
