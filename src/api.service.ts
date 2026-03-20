import { Injectable } from '@nestjs/common';
import axios from 'axios';

const BASE_URL = 'https://plataforma.surfgroup.com.br/api/spec-mobile/v1';

@Injectable()
export class ApiService {
  async login(coMvno: number) {
    const response = await axios.post(`${BASE_URL}/customer/login`, {
      nuDocumento: '99999909914',
      dsPassword: '1234',
      coMvno,
    }, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  }

  async consultaConsolidada(nuMsisdn: string, token: string) {
    const response = await axios.get(
      `${BASE_URL}/consumer/consulta-consolidada`,
      {
        params: { nuMsisdn },
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    return response.data;
  }

  async gerarPresignedUpload(key: string, token: string) {
    const response = await axios.get(
      `${BASE_URL}/uploads/s3/gerar-presigned-upload`,
      {
        params: { key },
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    return response.data;
  }

  async uploadToS3(presignedUrl: string, fileBuffer: Buffer) {
    const response = await axios.put(presignedUrl, fileBuffer, {
      headers: {
        'Content-Type': 'application/octet-stream',
      },
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });
    return response.status;
  }

  async listarBanners(noMvno: string, token: string) {
    const values = Array.from({ length: 10 }, (_, i) => `banner_${i + 1}.png`).join(',');
    const key = `mvno/${noMvno}/banners`;
    const response = await axios.get(
      `${BASE_URL}/uploads/s3/gerar-presigned-get-list`,
      {
        params: { key, values },
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    return response.data;
  }

  async fetchImage(url: string): Promise<{ data: Buffer; contentType: string }> {
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    return {
      data: Buffer.from(response.data),
      contentType: response.headers['content-type'] || 'image/png',
    };
  }
}
