import {
  Body,
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  UseGuards,
  Get,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { RegisterDto, LoginDto, ChangePasswordDto } from './dto/auth.dto';

@ApiTags('Auth')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * POST /api/v1/auth/register
   * Create a new user account and return a JWT token.
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register a new user account',
    description: `
**How to use:**
1. Provide fullName, email, password
2. Optionally specify role (admin/manager/employee)
3. If role not provided, defaults to 'employee'
4. Returns JWT token on success

**Example Request:**
\`\`\`json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "employee"
}
\`\`\`

**Example Response:**
\`\`\`json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "employee"
  }
}
\`\`\`
    `,
  })
  @ApiResponse({ status: 201, description: 'Account created successfully.' })
  @ApiResponse({ status: 409, description: 'Email already registered.' })
  @ApiResponse({ status: 400, description: 'Validation error.' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  /**
   * POST /api/v1/auth/login
   * Validate credentials and return a signed JWT token.
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login and receive a JWT access token',
    description: `
**How to use:**
1. Provide registered email and password
2. Returns JWT token on success
3. Use this token in Authorization header for protected routes

**Example Request:**
\`\`\`json
{
  "email": "john@example.com",
  "password": "password123"
}
\`\`\`

**Example Response:**
\`\`\`json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "role": "employee"
  }
}
\`\`\`

**Testing with dummy users:**
- admin@test.com / password123
- manager@test.com / password123
- employee@test.com / password123
    `,
  })
  @ApiResponse({ status: 200, description: 'Login successful.' })
  @ApiResponse({ status: 401, description: 'Invalid credentials.' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.password);
  }

  /**
   * GET /api/v1/auth/me
   * Returns the currently authenticated user's profile from the JWT payload.
   * Protected: requires a valid Bearer token.
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get current authenticated user profile',
    description: `
**How to use:**
1. First login to get JWT token
2. Click 'Authorize' button (🔓) at top of Swagger
3. Enter: Bearer <your_token>
4. Click 'Authorize' then 'Close'
5. Now you can test this endpoint

**Example Response:**
\`\`\`json
{
  "sub": "507f1f77bcf86cd799439011",
  "email": "john@example.com",
  "role": "employee"
}
\`\`\`
    `,
  })
  @ApiResponse({ status: 200, description: 'Current user payload.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid token.' })
  getMe(@CurrentUser() user: JwtPayload) {
    return user;
  }

  /**
   * POST /api/v1/auth/change-password
   * Allows an authenticated user to update their password.
   * Requires the current password for verification.
   */
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Change the authenticated user\'s password',
    description: `
**How to use:**
1. Must be authenticated (use Authorize button)
2. Provide current password for verification
3. Provide new password (min 8 characters)
4. New password must be different from old

**Example Request:**
\`\`\`json
{
  "oldPassword": "password123",
  "newPassword": "newpassword456"
}
\`\`\`

**Example Response:**
\`\`\`json
{
  "message": "Password changed successfully"
}
\`\`\`
    `,
  })
  @ApiResponse({ status: 200, description: 'Password changed successfully.' })
  @ApiResponse({ status: 401, description: 'Current password incorrect.' })
  @ApiResponse({ status: 400, description: 'New password same as old, or validation error.' })
  changePassword(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(
      user.sub,
      dto.oldPassword,
      dto.newPassword,
    );
  }
}
