import { TeamsService } from './teams.service';
declare class CreateTeamDto {
    companyId: string;
    name: string;
    description?: string;
    memberIds?: string[];
}
export declare class TeamsController {
    private readonly teamsService;
    constructor(teamsService: TeamsService);
    create(dto: CreateTeamDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/team.schema").TeamDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/team.schema").Team & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(companyId: string, page: number, limit: number): Promise<{
        data: (import("./schemas/team.schema").Team & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    findOne(id: string): Promise<import("./schemas/team.schema").TeamDocument>;
    addMember(id: string, userId: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/team.schema").TeamDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/team.schema").Team & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    removeMember(id: string, userId: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/team.schema").TeamDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/team.schema").Team & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
export {};
