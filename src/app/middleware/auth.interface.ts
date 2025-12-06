import { Request } from 'express';

export interface JwtPayload {
    userId: number;
    role: 'admin' | 'customer';
    iat: number; 
    exp: number; 
}

export interface AuthRequest extends Request {
    user?: JwtPayload;
}