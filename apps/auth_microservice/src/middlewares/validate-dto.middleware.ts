import { Request, Response, NextFunction } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

export const validateDto = (dtoClass: new () => object) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const dtoInstance = plainToInstance(dtoClass, req.body);
    const errors = await validate(dtoInstance, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    if (errors.length > 0) {
      return res.status(400).json({
        message: 'Validation error',
        errors: errors.map((err) => ({
          field: err.property,
          constraints: Object.values(err.constraints || {}),
        })),
      });
    }

    req.body = dtoInstance;
    next();
  };
};
