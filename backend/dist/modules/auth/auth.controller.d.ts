import { AuthService } from './auth.service';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
declare class RegisterDto {
    fullName: string;
    email: string;
    password: string;
    role?: 'admin' | 'manager' | 'employee';
}
declare class LoginDto {
    email: string;
    password: string;
}
declare class ChangePasswordDto {
    oldPassword: string;
    newPassword: string;
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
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
    login(dto: LoginDto): Promise<{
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
    getMe(user: JwtPayload): JwtPayload;
    changePassword(user: JwtPayload, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
export {};
