import {
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
} from '@nestjs/common';

export const getPostParseFilePipe = ({ fileIsRequired = true } = {}) =>
  new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: 15 * 1024 * 1024 }), // 15 MB
      new FileTypeValidator({
        fileType: '.(jpg|jpeg|png|webp|mp4|mpeg|quicktime|x-matroska)$',
      }),
    ],
    fileIsRequired,
  });
