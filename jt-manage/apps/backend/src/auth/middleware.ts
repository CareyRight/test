import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { APP_CONFIG } from "../config";

export interface AuthPayload {
  userId: string;
  teamId: string;
  role: string;
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Unauthorized" });

  const token = authHeader.replace("Bearer ", "");
  try {
    const payload = jwt.verify(token, APP_CONFIG.jwtSecret) as AuthPayload;
    (req as any).user = payload;
    return next();
  } catch (e) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user as AuthPayload | undefined;
  if (!user || user.role !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden" });
  }
  return next();
}
