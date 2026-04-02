import { UsersService } from './users.service';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
declare class UpdateProfileDto {
    fullName?: string;
    avatarUrl?: string;
}
declare class ChangeRoleDto {
    role: 'admin' | 'manager' | 'employee';
}
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(companyId: string, page: number, limit: number): Promise<{
        data: (import("./schemas/user.schema").User & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<import("./schemas/user.schema").UserDocument>;
    updateProfile(id: string, dto: UpdateProfileDto, user: JwtPayload): Promise<import("./schemas/user.schema").User & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    changeRole(id: string, dto: ChangeRoleDto): Promise<import("./schemas/user.schema").User & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    deactivate(id: string): Promise<{
        message: string;
    }>;
}
export {};
