import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, JwtPayload } from './auth.interface';

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret';


export const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
   
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ 
            success: false, 
            message: 'Unauthorized: Missing or invalid token format' 
        });
    }

    const token = authHeader.split(' ')[1];
   if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Token not found',
    });
  }

  if (!JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: 'Server misconfiguration: JWT_SECRET not set',
    });
  }

  try {

    const decoded = jwt.verify(token, JWT_SECRET) as unknown as JwtPayload;

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or expired token',
    });
  }
};


export const authorize = (roles: Array<'admin' | 'customer'>) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        

        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Unauthorized: Authentication required.' });
        }

        const userRole = req.user.role;


        if (!roles.includes(userRole)) {
            return res.status(403).json({ 
                success: false, 
                message: 'Forbidden: You do not have permission to access this resource.' 
            });
        }

        next(); 
    };
};