"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const api_service_1 = require("./api.service");
let ApiController = class ApiController {
    constructor(apiService) {
        this.apiService = apiService;
    }
    async login(body) {
        return this.apiService.login(body.coMvno);
    }
    async consultaConsolidada(nuMsisdn, auth) {
        const token = auth?.replace('Bearer ', '');
        return this.apiService.consultaConsolidada(nuMsisdn, token);
    }
    async presignedUpload(key, auth) {
        const token = auth?.replace('Bearer ', '');
        return this.apiService.gerarPresignedUpload(key, token);
    }
    async uploadS3(file, presignedUrl) {
        try {
            console.log('Upload request:', { presignedUrl: presignedUrl?.substring(0, 80), fileSize: file?.size, mimetype: file?.mimetype });
            const status = await this.apiService.uploadToS3(presignedUrl, file.buffer);
            console.log('Upload S3 status:', status);
            return { success: true, status };
        }
        catch (err) {
            console.error('Upload S3 error:', err?.response?.status, err?.response?.data || err.message);
            return { success: false, error: err?.response?.data || err.message, status: err?.response?.status };
        }
    }
    async listarBanners(noMvno, auth) {
        const token = auth?.replace('Bearer ', '');
        return this.apiService.listarBanners(noMvno, token);
    }
    async proxyImage(url, res) {
        const { data, contentType } = await this.apiService.fetchImage(url);
        res.set('Content-Type', contentType);
        res.send(data);
    }
};
exports.ApiController = ApiController;
__decorate([
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ApiController.prototype, "login", null);
__decorate([
    (0, common_1.Get)('consulta-consolidada'),
    __param(0, (0, common_1.Query)('nuMsisdn')),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ApiController.prototype, "consultaConsolidada", null);
__decorate([
    (0, common_1.Get)('presigned-upload'),
    __param(0, (0, common_1.Query)('key')),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ApiController.prototype, "presignedUpload", null);
__decorate([
    (0, common_1.Post)('upload-s3'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Body)('presignedUrl')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ApiController.prototype, "uploadS3", null);
__decorate([
    (0, common_1.Get)('listar-banners'),
    __param(0, (0, common_1.Query)('noMvno')),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ApiController.prototype, "listarBanners", null);
__decorate([
    (0, common_1.Get)('proxy-image'),
    __param(0, (0, common_1.Query)('url')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ApiController.prototype, "proxyImage", null);
exports.ApiController = ApiController = __decorate([
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [api_service_1.ApiService])
], ApiController);
//# sourceMappingURL=api.controller.js.map