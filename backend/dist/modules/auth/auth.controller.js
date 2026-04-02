"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const auth_service_1 = require("./auth.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_dto_1 = require("./dto/auth.dto");
let AuthController = class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    register(dto) {
        return this.authService.register(dto);
    }
    login(dto) {
        return this.authService.login(dto.email, dto.password);
    }
    getMe(user) {
        return user;
    }
    changePassword(user, dto) {
        return this.authService.changePassword(user.sub, dto.oldPassword, dto.newPassword);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('register'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({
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
    }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Account created successfully.' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Email already registered.' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Validation error.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [auth_dto_1.RegisterDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "register", null);
__decorate([
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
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
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Login successful.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Invalid credentials.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [auth_dto_1.LoginDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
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
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Current user payload.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Missing or invalid token.' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "getMe", null);
__decorate([
    (0, common_1.Post)('change-password'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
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
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Password changed successfully.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Current password incorrect.' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'New password same as old, or validation error.' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, auth_dto_1.ChangePasswordDto]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "changePassword", null);
exports.AuthController = AuthController = __decorate([
    (0, swagger_1.ApiTags)('Auth'),
    (0, common_1.Controller)({ path: 'auth', version: '1' }),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map