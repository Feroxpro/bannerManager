import { Response } from 'express';
import { ApiService } from './api.service';
export declare class ApiController {
    private readonly apiService;
    constructor(apiService: ApiService);
    login(body: {
        coMvno: number;
    }): Promise<any>;
    consultaConsolidada(nuMsisdn: string, auth: string): Promise<any>;
    presignedUpload(key: string, auth: string): Promise<any>;
    uploadS3(file: any, presignedUrl: string): Promise<{
        success: boolean;
        status: number;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        status: any;
    }>;
    listarBanners(noMvno: string, auth: string): Promise<any>;
    proxyImage(url: string, res: Response): Promise<void>;
}
