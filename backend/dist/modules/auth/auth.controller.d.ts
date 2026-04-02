import { AuthService } from './auth.service';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { RegisterDto, LoginDto, ChangePasswordDto } from './dto/auth.dto';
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
