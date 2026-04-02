export type AppUser = {
    id: string;
    fullName: string;
    email: string;
    passwordHash: string;
    companyId?: string;
    isActive: boolean;
    createdAt: string;
};
export declare class UsersService {
    private readonly users;
    create(user: Omit<AppUser, 'id' | 'createdAt'>): AppUser;
    findByEmail(email: string): AppUser | undefined;
    findAll(): Omit<AppUser, 'passwordHash'>[];
}
