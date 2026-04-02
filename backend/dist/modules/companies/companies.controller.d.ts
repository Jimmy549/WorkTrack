import { CompaniesService } from './companies.service';
declare class CreateCompanyDto {
    name: string;
    ownerUserId: string;
}
export declare class CompaniesController {
    private readonly companiesService;
    constructor(companiesService: CompaniesService);
    create(dto: CreateCompanyDto): import("./companies.service").Company;
    list(): import("./companies.service").Company[];
}
export {};
