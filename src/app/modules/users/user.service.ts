import { query } from '../../../config/db';
import { User } from '../auth/auth.interface'; 

//user update data
interface UserUpdateData {
    name?: string;
    email?: string;
    phone?: string;
    role?: 'admin' | 'customer';
}


// get all users
export const getAllUsers = async (): Promise<Omit<User, 'password'>[]> => {
    const result = await query(
        `SELECT id, name, email, phone, role FROM users ORDER BY id ASC`
    );

    return result.rows as Omit<User, 'password'>[];
};

// get user by id
export const getUserById = async (id: number): Promise<Omit<User, 'password'> | null> => {
    const result = await query(
        `SELECT id, name, email, phone, role FROM users WHERE id = $1`,
        [id]
    );
    return result.rows[0] ? (result.rows[0] as Omit<User, 'password'>) : null;
};

//update user
export const updateUser = async (id: number, updateData: UserUpdateData): Promise<Omit<User, 'password'> | null> => {
    
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    
    if (fields.length === 0) return getUserById(id);

    const setClause = fields.map((field, index) => `${field} = $${index + 1}`).join(', ');
    
    values.push(id, new Date());
    
    const result = await query(
        `UPDATE users SET ${setClause}, updated_at = $${values.length} WHERE id = $${values.length - 1} RETURNING id, name, email, phone, role`,
        values
    );

    return result.rows[0] ? (result.rows[0] as Omit<User, 'password'>) : null;
};

// delete user
export const deleteUser = async (id: number): Promise<boolean> => {
    const bookingCheck = await query(
        `SELECT COUNT(*) FROM bookings 
         WHERE customer_id = $1 AND (status = 'active' OR rent_end_date > NOW())`,
        [id]
    );

    const activeBookings = parseInt(bookingCheck.rows[0].count, 10);

    if (activeBookings > 0) {
        return false;
    }


    const result = await query(
        `DELETE FROM users WHERE id = $1 RETURNING id`,
        [id]
    );


     return result.rowCount !== null && result.rowCount > 0;
};