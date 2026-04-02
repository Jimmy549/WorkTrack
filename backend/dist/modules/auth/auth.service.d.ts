import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import { UserDocument } from '../users/schemas/user.schema';
export declare class AuthService {
    private readonly userModel;
    private readonly jwtService;
    private readonly logger;
    constructor(userModel: Model<UserDocument>, jwtService: JwtService);
    register(dto: {
        fullName: string;
        email: string;
        password: string;
        role?: 'admin' | 'manager' | 'employee';
    }): Promise<{
        accessToken: string;
        tokenType: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            role: "admin" | "manager" | "employee";
            companyId: string | null;
        };
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        tokenType: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            role: "admin" | "manager" | "employee";
            companyId: string | null;
        };
    }>;
    private issueTokens;
    changePassword(userId: string, oldPassword: string, newPassword: string): Promise<{
        message: string;
    }>;
}
