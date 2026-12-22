import { Router, Request, Response } from 'express';

import { redis, rmq } from '../config/infra.js';

const router = Router();

// Login Route (Email / Password Auth)
router.post('/login', async (req: Request, res: Response) => {
  const { body } = req;

  // TODO: remove it after realization (just for TEST)
  await redis.set(`last_event:${body.userId}`, body, 3600);
  await rmq.publish('user.events', body);

  return res.json({ message: 'Successfully logged in' });
});

export const authRoutes = router;
