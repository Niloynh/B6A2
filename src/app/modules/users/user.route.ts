import { Router } from 'express';
import { getUsers, editUser, removeUser } from './user.controller';
import { auth, authorize } from '../../middleware/auth';

const router = Router();

router.get(
    '/', 
    auth, 
    authorize(['admin']), 
    getUsers
);

router.put(
    '/:userId', 
    auth, 
    authorize(['admin', 'customer']), 
    editUser
);

router.delete(
    '/:userId', 
    auth, 
    authorize(['admin']), 
    removeUser
);

export const userRoutes = router;