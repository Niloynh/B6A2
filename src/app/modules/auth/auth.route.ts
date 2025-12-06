import { Router } from 'express';
import { signup, signin } from './auth.controller';
import { auth, authorize } from '../../middleware/auth';


const router = Router();

router.post('/signup', signup);
router.post('/signin', signin);

router.post('/', auth, authorize(['admin']), (req, res) => {
       
        res.send('Vehicle created by Admin');
    }
);

export const authRoutes = router;