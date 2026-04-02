export type Company = {
    id: string;
    name: string;
    ownerUserId: string;
    createdAt: string;
};
export declare class CompaniesService {
    private readonly companies;
    create(name: string, ownerUserId: string): Company;
    findAll(): Company[];
}
