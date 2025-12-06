import { TUserRole } from "../../interface";

export type TUser = {
    id?: number;
    name: string;
    email: string;
    phone: string;
    role: TUserRole
}