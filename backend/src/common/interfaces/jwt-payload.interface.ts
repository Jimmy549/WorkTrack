/**
 * Shape of the payload embedded inside every signed JWT token.
 * `sub`  – MongoDB user _id (string)
 * `email`– user's email address
 * `role` – RBAC role: 'admin' | 'manager' | 'employee'
 */
export interface JwtPayload {
  sub: string;
  email: string;
  role: 'admin' | 'manager' | 'employee';
}
