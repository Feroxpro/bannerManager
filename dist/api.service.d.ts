export declare class ApiService {
    login(coMvno: number): Promise<any>;
    consultaConsolidada(nuMsisdn: string, token: string): Promise<any>;
    gerarPresignedUpload(key: string, token: string): Promise<any>;
    uploadToS3(presignedUrl: string, fileBuffer: Buffer): Promise<number>;
    listarBanners(noMvno: string, token: string): Promise<any>;
    fetchImage(url: string): Promise<{
        data: Buffer;
        contentType: string;
    }>;
}
