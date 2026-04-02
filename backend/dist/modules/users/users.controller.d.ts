import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    listUsers(): Omit<import("./users.service").AppUser, "passwordHash">[];
}
