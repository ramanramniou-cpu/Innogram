import {
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
} from '@nestjs/common';

export const filesLimit = 10; // Maximum number of files allowed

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
