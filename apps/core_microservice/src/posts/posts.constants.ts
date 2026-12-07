import {
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
} from '@nestjs/common';

export const filesLimit = 10; // Maximum number of files allowed

export const getPostParseFilePipe = ({ fileIsRequired = true } = {}) =>
  new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({ maxSize: 100 * 1024 * 1024 }), // 100 MB
      new FileTypeValidator({
        fileType: '.(jpg|jpeg|png|webp|mp4|mpeg|quicktime|x-matroska)$',
        skipMagicNumbersValidation: true,
      }),
    ],
    fileIsRequired,
  });
