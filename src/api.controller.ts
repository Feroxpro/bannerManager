import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Headers,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { ApiService } from './api.service';

@Controller('api')
export class ApiController {
  constructor(private readonly apiService: ApiService) {}

  @Post('login')
  async login(@Body() body: { coMvno: number }) {
    return this.apiService.login(body.coMvno);
  }

  @Get('consulta-consolidada')
  async consultaConsolidada(
    @Query('nuMsisdn') nuMsisdn: string,
    @Headers('authorization') auth: string,
  ) {
    const token = auth?.replace('Bearer ', '');
    return this.apiService.consultaConsolidada(nuMsisdn, token);
  }

  @Get('presigned-upload')
  async presignedUpload(
    @Query('key') key: string,
    @Headers('authorization') auth: string,
  ) {
    const token = auth?.replace('Bearer ', '');
    return this.apiService.gerarPresignedUpload(key, token);
  }

  @Post('upload-s3')
  @UseInterceptors(FileInterceptor('file'))
  async uploadS3(
    @UploadedFile() file: any,
    @Body('presignedUrl') presignedUrl: string,
  ) {
    try {
      console.log('Upload request:', { presignedUrl: presignedUrl?.substring(0, 80), fileSize: file?.size, mimetype: file?.mimetype });
      const status = await this.apiService.uploadToS3(
        presignedUrl,
        file.buffer,
      );
      console.log('Upload S3 status:', status);
      return { success: true, status };
    } catch (err) {
      console.error('Upload S3 error:', err?.response?.status, err?.response?.data || err.message);
      return { success: false, error: err?.response?.data || err.message, status: err?.response?.status };
    }
  }

  @Get('listar-banners')
  async listarBanners(
    @Query('noMvno') noMvno: string,
    @Headers('authorization') auth: string,
  ) {
    const token = auth?.replace('Bearer ', '');
    return this.apiService.listarBanners(noMvno, token);
  }

  @Get('proxy-image')
  async proxyImage(@Query('url') url: string, @Res() res: Response) {
    const { data, contentType } = await this.apiService.fetchImage(url);
    res.set('Content-Type', contentType);
    res.send(data);
  }
}
