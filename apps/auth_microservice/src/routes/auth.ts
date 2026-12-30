import { Router } from 'express';

import { AuthController } from '@/controllers/auth.controller.js';

import { authGuard } from '@/middlewares/auth-guard.middleware.js';
import { validateDto } from '@/middlewares/validate-dto.middleware.js';
import { ChangePasswordDto, SignInDto, SignUpDto } from '@/dto/auth.dto.js';

const router = Router();
const authController = new AuthController();

router.get('/google', authController.googleRedirect);
router.get('/google/callback', authController.googleCallback);

router.post('/sign-up', validateDto(SignUpDto), authController.signUp);
router.post('/sign-in', validateDto(SignInDto), authController.signIn);

router.post('/refresh', authController.refresh);
router.post('/sign-out', authController.signOut);

router.post(
  '/change-password',
  authGuard,
  validateDto(ChangePasswordDto),
  authController.changePassword,
);

export const authRoutes = router;
