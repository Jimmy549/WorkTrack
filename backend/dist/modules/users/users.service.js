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
var UsersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("./schemas/user.schema");
let UsersService = UsersService_1 = class UsersService {
    userModel;
    logger = new common_1.Logger(UsersService_1.name);
    constructor(userModel) {
        this.userModel = userModel;
    }
    async findByCompany(companyId, page = 1, limit = 20) {
        const safeLimit = Math.min(limit, 100);
        const skip = (page - 1) * safeLimit;
        const [users, total] = await Promise.all([
            this.userModel
                .find({ companyId: new mongoose_2.Types.ObjectId(companyId), isActive: true })
                .select('-passwordHash')
                .skip(skip)
                .limit(safeLimit)
                .lean(),
            this.userModel.countDocuments({
                companyId: new mongoose_2.Types.ObjectId(companyId),
                isActive: true,
            }),
        ]);
        return {
            data: users,
            meta: { total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) },
        };
    }
    async findByEmail(email) {
        return this.userModel
            .findOne({ email: email.toLowerCase() })
            .select('+passwordHash')
            .exec();
    }
    async findById(id) {
        const user = await this.userModel.findById(id).select('-passwordHash').exec();
        if (!user) {
            throw new common_1.NotFoundException(`User with id '${id}' not found.`);
        }
        return user;
    }
    async updateProfile(targetUserId, requester, updates) {
        if (requester.role !== 'admin' && requester.sub !== targetUserId) {
            throw new common_1.ForbiddenException('You are not allowed to edit another user\'s profile.');
        }
        const updated = await this.userModel
            .findByIdAndUpdate(targetUserId, { $set: updates }, { new: true })
            .select('-passwordHash')
            .lean();
        if (!updated) {
            throw new common_1.NotFoundException(`User with id '${targetUserId}' not found.`);
        }
        this.logger.log(`Profile updated for user ${targetUserId}`);
        return updated;
    }
    async changeRole(targetUserId, newRole) {
        const updated = await this.userModel
            .findByIdAndUpdate(targetUserId, { $set: { role: newRole } }, { new: true })
            .select('-passwordHash')
            .lean();
        if (!updated) {
            throw new common_1.NotFoundException(`User with id '${targetUserId}' not found.`);
        }
        this.logger.log(`Role changed to '${newRole}' for user ${targetUserId}`);
        return updated;
    }
    async deactivate(targetUserId) {
        const updated = await this.userModel
            .findByIdAndUpdate(targetUserId, { $set: { isActive: false } }, { new: true })
            .select('-passwordHash')
            .lean();
        if (!updated) {
            throw new common_1.NotFoundException(`User with id '${targetUserId}' not found.`);
        }
        this.logger.warn(`User account deactivated: ${targetUserId}`);
        return { message: 'User account deactivated successfully.' };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = UsersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], UsersService);
//# sourceMappingURL=users.service.js.map