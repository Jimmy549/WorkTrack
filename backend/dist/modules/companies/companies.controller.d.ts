import { CompaniesService } from './companies.service';
import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
declare class CreateCompanyDto {
    name: string;
    logoUrl?: string;
}
export declare class CompaniesController {
    private readonly companiesService;
    constructor(companiesService: CompaniesService);
    create(dto: CreateCompanyDto, user: JwtPayload): Promise<import("mongoose").Document<unknown, {}, import("./schemas/company.schema").CompanyDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/company.schema").Company & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(page: number, limit: number): Promise<{
        data: (import("./schemas/company.schema").Company & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: import("mongoose").Types.ObjectId;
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
    findOne(id: string): Promise<import("./schemas/company.schema").CompanyDocument>;
}
export {};
