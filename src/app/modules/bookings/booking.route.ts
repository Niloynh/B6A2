import { Router } from 'express';
import { 
    addBooking, 
    viewBookings, 
    processBooking,
    processExpiredReturns 
} from './booking.controller';
import { auth, authorize } from '../../middleware/auth';

const router = Router();


router.post(
    '/', 
    auth, 
    authorize(['admin', 'customer']),
    addBooking
);

router.get(
    '/', 
    auth, 
    authorize(['admin', 'customer']),
    viewBookings
);


router.put(
    '/:bookingId', 
    auth, 
    authorize(['admin', 'customer']),
    processBooking
);

router.get(
    '/auto-process-returns', 
    auth, 
    authorize(['admin']), 
    processExpiredReturns
);

export const bookingRoutes = router;