import { Model, Types } from 'mongoose';
import { Company, CompanyDocument } from './schemas/company.schema';
import { UserDocument } from '../users/schemas/user.schema';
export declare class CompaniesService {
    private readonly companyModel;
    private readonly userModel;
    private readonly logger;
    constructor(companyModel: Model<CompanyDocument>, userModel: Model<UserDocument>);
    create(name: string, ownerUserId: string, logoUrl?: string): Promise<import("mongoose").Document<unknown, {}, CompanyDocument, {}, import("mongoose").DefaultSchemaOptions> & Company & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findById(id: string): Promise<CompanyDocument>;
    findAll(page?: number, limit?: number): Promise<{
        data: (Company & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: Types.ObjectId;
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
}
