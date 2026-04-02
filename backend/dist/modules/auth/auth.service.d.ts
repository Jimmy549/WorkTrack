import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    register(fullName: string, email: string, password: string): Promise<{
        accessToken: string;
        tokenType: string;
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        tokenType: string;
    }>;
    private issueToken;
}
