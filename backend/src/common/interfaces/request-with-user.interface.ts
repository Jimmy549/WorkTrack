import { Request } from 'express';
import { JwtPayload } from './jwt-payload.interface';

/**
 * Extended Express Request that carries the authenticated user payload
 * after the JwtAuthGuard validates the Bearer token.
 */
export interface RequestWithUser extends Request {
  user: JwtPayload;
}
