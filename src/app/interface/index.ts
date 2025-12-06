export type TUserRole = 'admin' | 'customer';


export interface IJwtPayload {
    userId: number;
    role: TUserRole;
    iat:number;
    exp: number;
}