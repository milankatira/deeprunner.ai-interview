import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { IUser } from '../models/User';

export interface AuthRequest extends Request {
    user?: IUser;
}

export const protect = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET as string
            ) as {
                id: string;
                role: 'Buyer' | 'Supplier';
            };
            req.user = { id: decoded.id, role: decoded.role } as IUser;
            next();
        } catch (error) {
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

export const authorize = (...roles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user || !roles.map(role => role.toLowerCase()).includes(req.user.role.toLowerCase())) {
            return res
                .status(403)
                .json({
                    message: `User role ${req.user?.role} is not authorized to access this route`,
                });
        }
        next();
    };
};
