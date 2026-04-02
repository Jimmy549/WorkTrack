import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

/**
 * Data Transfer Object for user registration
 * 
 * Example usage:
 * POST /api/v1/auth/register
 * {
 *   "fullName": "John Doe",
 *   "email": "john@example.com",
 *   "password": "password123",
 *   "role": "employee"
 * }
 */
export class RegisterDto {
  @ApiProperty({
    description: 'Full name of the user',
    example: 'John Doe',
    required: true,
  })
  @IsString()
  fullName!: string;

  @ApiProperty({
    description: 'Email address (must be unique)',
    example: 'john@example.com',
    required: true,
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'Password (minimum 8 characters)',
    example: 'password123',
    minLength: 8,
    required: true,
  })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters.' })
  password!: string;

  @ApiProperty({
    description: 'User role (defaults to employee if not provided)',
    example: 'employee',
    enum: ['admin', 'manager', 'employee'],
    required: false,
    default: 'employee',
  })
  @IsOptional()
  @IsEnum(['admin', 'manager', 'employee'])
  role?: 'admin' | 'manager' | 'employee';
}

/**
 * Data Transfer Object for user login
 * 
 * Example usage:
 * POST /api/v1/auth/login
 * {
 *   "email": "john@example.com",
 *   "password": "password123"
 * }
 */
export class LoginDto {
  @ApiProperty({
    description: 'Registered email address',
    example: 'john@example.com',
    required: true,
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'User password',
    example: 'password123',
    required: true,
  })
  @IsString()
  password!: string;
}

/**
 * Data Transfer Object for changing password
 * 
 * Example usage:
 * POST /api/v1/auth/change-password
 * Headers: { "Authorization": "Bearer <your_jwt_token>" }
 * {
 *   "oldPassword": "password123",
 *   "newPassword": "newpassword456"
 * }
 */
export class ChangePasswordDto {
  @ApiProperty({
    description: 'Current password for verification',
    example: 'password123',
    required: true,
  })
  @IsString()
  oldPassword!: string;

  @ApiProperty({
    description: 'New password (minimum 8 characters)',
    example: 'newpassword456',
    minLength: 8,
    required: true,
  })
  @IsString()
  @MinLength(8, { message: 'New password must be at least 8 characters.' })
  newPassword!: string;
}
