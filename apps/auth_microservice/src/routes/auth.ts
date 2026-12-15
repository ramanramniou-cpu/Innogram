import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = Router();

// Login Route (Email / Password Auth)
router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  return res.json({ message: "Successfully logged in" });
});

export const authRoutes = router;
