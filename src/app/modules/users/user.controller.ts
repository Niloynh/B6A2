import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.interface'; // Import AuthRequest for user info
import { getAllUsers, updateUser, deleteUser, getUserById } from './user.service';


//get user
export const getUsers = async (req: AuthRequest, res: Response) => {
    try {
        const users = await getAllUsers();
        
        res.status(200).json({
            success: true,
            message: 'Users retrieved successfully',
            data: users
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to retrieve users.', error: error.message });
    }
};

//edit user
export const editUser = async (req: AuthRequest, res: Response) => {
    try {
        const targetUserId = parseInt(req.params.userId!);
        const currentUser = req.user; 
        const updateData = req.body;

        if (isNaN(targetUserId)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID format.' });
        }
        
    
        if (currentUser?.role !== 'admin' && currentUser?.userId !== targetUserId) {
            return res.status(403).json({ success: false, message: 'Forbidden: You can only update your own profile.' });
        }

    
        if (currentUser?.role === 'customer' && updateData.role) {
             return res.status(403).json({ success: false, message: 'Forbidden: Customers cannot change their role.' });
        }

    
        if (updateData.password) {
            return res.status(400).json({ success: false, message: 'Password must be updated via a dedicated endpoint.' });
        }
        
        const updatedUser = await updateUser(targetUserId, updateData);

        if (!updatedUser) {
            return res.status(404).json({ success: false, message: 'User not found or update failed.' });
        }

        res.status(200).json({
            success: true,
            message: 'User profile updated successfully',
            data: updatedUser
        });

    } catch (error: any) {
        if (error.code === '23505') {
            return res.status(409).json({ success: false, message: 'User with this email already exists.' });
        }
        res.status(500).json({ success: false, message: 'Failed to update user.', error: error.message });
    }
};

//remove user
export const removeUser = async (req: AuthRequest, res: Response) => {
    try {
        const userId = parseInt(req.params.userId!);
        
        if (isNaN(userId)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID format.' });
        }
        
        if (req.user?.userId === userId) {
             return res.status(400).json({ success: false, message: 'Cannot delete own active account via this endpoint.' });
        }

        const deleted = await deleteUser(userId);

        if (deleted === false) {
             return res.status(400).json({ success: false, message: 'Cannot delete user: Active or future bookings exist.' });
        }
        
        if (deleted === true) {
            res.status(200).json({
                success: true,
                message: 'User deleted successfully',
            });
        } else {
            const user = await getUserById(userId);
            if (!user) {
                res.status(404).json({ success: false, message: 'User not found.' });
            } else {
                 res.status(500).json({ success: false, message: 'Failed to delete user.' });
            }
        }

    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to delete user.', error: error.message });
    }
};