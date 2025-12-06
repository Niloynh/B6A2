import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.interface';
import { 
    createBooking, 
    getBookings, 
    updateBookingStatus, 
    getBookingById,
    autoReturnExpiredBookings 
} from './booking.service';

import { CreateBookingData } from './booking.interface';


// add booking
export const addBooking = async (req: AuthRequest, res: Response) => {
    try {

        const authenticatedCustomerId = req.user?.userId;
        
        const bookingData: CreateBookingData = req.body; 

        const { vehicle_id, rent_start_date, rent_end_date, customer_id } = bookingData as any; 



        if (!authenticatedCustomerId) {
            return res.status(401).json({ success: false, message: 'Authentication failed: Token missing user ID.' });
        }

        if (!customer_id) {
             return res.status(400).json({ success: false, message: 'Customer ID is required in the request body.' });
        }

        if (customer_id !== authenticatedCustomerId) {
            return res.status(403).json({ 
                success: false, 
                message: 'Forbidden: Cannot create booking for another user. Customer ID in body must match authenticated user ID.' 
            });
        }
        

        if (!vehicle_id || !rent_start_date || !rent_end_date) {
            return res.status(400).json({ success: false, message: 'Vehicle ID, start date, and end date are required.' });
        }
        

        const newBooking = await createBooking(bookingData, authenticatedCustomerId); 

        res.status(201).json({
            success: true,
            message: 'Booking created successfully.',
            data: newBooking
        });

    } catch (error: any) {
        let statusCode = 500;
        let message = 'Failed to create booking.';
        
        if (error.message.includes('Vehicle not found') || error.message.includes('Vehicle is currently booked')) {
            statusCode = 404;
            message = error.message;
        } else if (error.message.includes('end date must be after start date')) {
            statusCode = 400;
            message = error.message;
        }
        
        res.status(statusCode).json({ success: false, message: message, error: error.message });
    }
};


// view booking
export const viewBookings = async (req: AuthRequest, res: Response) => {
    try {
        const currentUser = req.user;
        let customerId: number | undefined;
        
  
        if (currentUser?.role === 'customer') {
            customerId = currentUser.userId;
        }
        
        const bookings = await getBookings(customerId);

        res.status(200).json({
            success: true,
            message: 'Bookings retrieved successfully.',
            data: bookings
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to retrieve bookings.', error: error.message });
    }
};


// booking process
export const processBooking = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.params.bookingId) {
             return res.status(400).json({ success: false, message: 'Booking ID is missing from request parameters.' });
        }
        
        const bookingId = parseInt(req.params.bookingId);
        const currentUser = req.user;
        const { status } = req.body; 

        if (isNaN(bookingId) || !currentUser) {
            return res.status(400).json({ success: false, message: 'Invalid request parameters or authentication missing.' });
        }
        

        if (status !== 'cancelled' && status !== 'returned') {
             return res.status(400).json({ success: false, message: 'Invalid status provided.' });
        }
        
        const booking = await getBookingById(bookingId);

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }
        

        if (currentUser.role === 'customer') {
            if (booking.customer_id !== currentUser.userId) {
                return res.status(403).json({ success: false, message: 'Forbidden: You can only modify your own bookings.' });
            }
            if (status === 'returned') {
                 return res.status(403).json({ success: false, message: 'Forbidden: Customers cannot mark bookings as "returned".' });
            }
            if (booking.status !== 'active') {
                return res.status(400).json({ success: false, message: `Cannot cancel a booking that is already ${booking.status}.` });
            }
          
    
            if (new Date(booking.rent_start_date) < new Date()) {
                 return res.status(400).json({ success: false, message: 'Cannot cancel a booking after the rental period has started.' });
            }
        }

        if (currentUser.role === 'admin') {
         
            if (status === 'returned' && booking.status !== 'active') {
                 return res.status(400).json({ success: false, message: `Admin cannot mark a booking as "returned" if status is ${booking.status}.` });
            }
       
             if (status === 'cancelled' && booking.status !== 'active') {
                 return res.status(400).json({ success: false, message: `Admin cannot cancel a booking that is already ${booking.status}.` });
            }
        }
        

        const updatedBooking = await updateBookingStatus(bookingId, status);

        if (!updatedBooking) {
            return res.status(400).json({ success: false, message: 'Booking update failed. It might already be cancelled or returned.' });
        }

        res.status(200).json({
            success: true,
            message: `Booking '${status}' successfully.`,
            data: updatedBooking
        });

    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to process booking.', error: error.message });
    }
};

// expire 
export const processExpiredReturns = async (req: AuthRequest, res: Response) => {
    try {
        
        const updatedCount = await autoReturnExpiredBookings();
        
        res.status(200).json({
            success: true,
            message: `${updatedCount} expired booking(s) automatically marked as 'returned'.`,
            data: {
                count: updatedCount
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to auto-process returns.', error: error.message });
    }
};