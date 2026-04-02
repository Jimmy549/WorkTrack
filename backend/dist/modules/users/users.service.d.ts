import { Model, Types } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
export declare class UsersService {
    private readonly userModel;
    private readonly logger;
    constructor(userModel: Model<UserDocument>);
    findByCompany(companyId: string, page?: number, limit?: number): Promise<{
        data: (User & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: Types.ObjectId;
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
    findByEmail(email: string): Promise<UserDocument | null>;
    findById(id: string): Promise<UserDocument>;
    updateProfile(targetUserId: string, requester: JwtPayload, updates: {
        fullName?: string;
        avatarUrl?: string;
    }): Promise<User & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    changeRole(targetUserId: string, newRole: 'admin' | 'manager' | 'employee'): Promise<User & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    deactivate(targetUserId: string): Promise<{
        message: string;
    }>;
}
