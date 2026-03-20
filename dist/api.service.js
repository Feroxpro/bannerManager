"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
const BASE_URL = 'https://plataforma.surfgroup.com.br/api/spec-mobile/v1';
let ApiService = class ApiService {
    async login(coMvno) {
        const response = await axios_1.default.post(`${BASE_URL}/customer/login`, {
            nuDocumento: '99999909914',
            dsPassword: '1234',
            coMvno,
        }, {
            headers: { 'Content-Type': 'application/json' },
        });
        return response.data;
    }
    async consultaConsolidada(nuMsisdn, token) {
        const response = await axios_1.default.get(`${BASE_URL}/consumer/consulta-consolidada`, {
            params: { nuMsisdn },
            headers: { Authorization: `Bearer ${token}` },
        });
        return response.data;
    }
    async gerarPresignedUpload(key, token) {
        const response = await axios_1.default.get(`${BASE_URL}/uploads/s3/gerar-presigned-upload`, {
            params: { key },
            headers: { Authorization: `Bearer ${token}` },
        });
        return response.data;
    }
    async uploadToS3(presignedUrl, fileBuffer) {
        const response = await axios_1.default.put(presignedUrl, fileBuffer, {
            headers: {
                'Content-Type': 'application/octet-stream',
            },
            maxBodyLength: Infinity,
            maxContentLength: Infinity,
        });
        return response.status;
    }
    async listarBanners(noMvno, token) {
        const values = Array.from({ length: 10 }, (_, i) => `banner_${i + 1}.png`).join(',');
        const key = `mvno/${noMvno}/banners`;
        const response = await axios_1.default.get(`${BASE_URL}/uploads/s3/gerar-presigned-get-list`, {
            params: { key, values },
            headers: { Authorization: `Bearer ${token}` },
        });
        return response.data;
    }
    async fetchImage(url) {
        const response = await axios_1.default.get(url, { responseType: 'arraybuffer' });
        return {
            data: Buffer.from(response.data),
            contentType: response.headers['content-type'] || 'image/png',
        };
    }
};
exports.ApiService = ApiService;
exports.ApiService = ApiService = __decorate([
    (0, common_1.Injectable)()
], ApiService);
//# sourceMappingURL=api.service.js.map