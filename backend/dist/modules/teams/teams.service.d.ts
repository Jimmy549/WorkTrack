import { Model, Types } from 'mongoose';
import { Team, TeamDocument } from './schemas/team.schema';
export declare class TeamsService {
    private readonly teamModel;
    private readonly logger;
    constructor(teamModel: Model<TeamDocument>);
    create(dto: {
        companyId: string;
        name: string;
        description?: string;
        memberIds?: string[];
    }): Promise<import("mongoose").Document<unknown, {}, TeamDocument, {}, import("mongoose").DefaultSchemaOptions> & Team & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findByCompany(companyId: string, page?: number, limit?: number): Promise<{
        data: (Team & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    findById(id: string): Promise<TeamDocument>;
    addMember(teamId: string, userId: string): Promise<import("mongoose").Document<unknown, {}, TeamDocument, {}, import("mongoose").DefaultSchemaOptions> & Team & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    removeMember(teamId: string, userId: string): Promise<import("mongoose").Document<unknown, {}, TeamDocument, {}, import("mongoose").DefaultSchemaOptions> & Team & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
