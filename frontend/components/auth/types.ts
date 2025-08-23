export type UserRole = 'Buyer' | 'Supplier';

export interface User {
    password: string;
    email: string;
    role: UserRole;
}
