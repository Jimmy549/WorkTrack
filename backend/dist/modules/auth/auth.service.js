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
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt_1 = require("bcrypt");
const user_schema_1 = require("../users/schemas/user.schema");
let AuthService = AuthService_1 = class AuthService {
    userModel;
    jwtService;
    logger = new common_1.Logger(AuthService_1.name);
    constructor(userModel, jwtService) {
        this.userModel = userModel;
        this.jwtService = jwtService;
    }
    async register(dto) {
        const existing = await this.userModel
            .findOne({ email: dto.email.toLowerCase() })
            .lean();
        if (existing) {
            throw new common_1.ConflictException(`An account with email '${dto.email}' already exists.`);
        }
        const passwordHash = await (0, bcrypt_1.hash)(dto.password, 12);
        let user;
        try {
            user = await this.userModel.create({
                fullName: dto.fullName,
                email: dto.email.toLowerCase(),
                passwordHash,
                role: dto.role ?? 'employee',
                isActive: true,
            });
        }
        catch (err) {
            if (err.code === 11000) {
                throw new common_1.ConflictException(`An account with email '${dto.email}' already exists.`);
            }
            this.logger.error('User creation failed', err);
            throw new common_1.InternalServerErrorException('Failed to create account. Please try again.');
        }
        this.logger.log(`New user registered: ${user.email} (${user._id})`);
        return this.issueTokens(user);
    }
    async login(email, password) {
        const user = await this.userModel
            .findOne({ email: email.toLowerCase() })
            .select('+passwordHash')
            .exec();
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid email or password.');
        }
        if (!user.isActive) {
            throw new common_1.UnauthorizedException('Your account has been suspended. Contact your administrator.');
        }
        const isPasswordValid = await (0, bcrypt_1.compare)(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid email or password.');
        }
        this.logger.log(`User logged in: ${user.email} (${user._id})`);
        return this.issueTokens(user);
    }
    issueTokens(user) {
        if (!user._id) {
            throw new common_1.BadRequestException('User document missing _id');
        }
        const payload = {
            sub: user._id.toString(),
            email: user.email,
            role: user.role,
        };
        const accessToken = this.jwtService.sign(payload);
        return {
            accessToken,
            tokenType: 'Bearer',
            user: {
                id: payload.sub,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                companyId: user.companyId?.toString() ?? null,
            },
        };
    }
    async changePassword(userId, oldPassword, newPassword) {
        const user = await this.userModel
            .findById(userId)
            .select('+passwordHash')
            .exec();
        if (!user) {
            throw new common_1.NotFoundException('User not found.');
        }
        const isOldPasswordValid = await (0, bcrypt_1.compare)(oldPassword, user.passwordHash);
        if (!isOldPasswordValid) {
            throw new common_1.UnauthorizedException('Current password is incorrect.');
        }
        const isSamePassword = await (0, bcrypt_1.compare)(newPassword, user.passwordHash);
        if (isSamePassword) {
            throw new common_1.BadRequestException('New password must be different from the current password.');
        }
        const newHash = await (0, bcrypt_1.hash)(newPassword, 12);
        await this.userModel.findByIdAndUpdate(userId, {
            $set: { passwordHash: newHash },
        });
        this.logger.log(`Password changed for user ${userId}`);
        return { message: 'Password changed successfully.' };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map