import { AuthService } from './auth.service';
declare class RegisterDto {
    fullName: string;
    email: string;
    password: string;
}
declare class LoginDto {
    email: string;
    password: string;
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        tokenType: string;
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        tokenType: string;
    }>;
}
export {};
