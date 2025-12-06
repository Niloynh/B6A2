import { PoolClient } from 'pg';
import { query, pool } from '../../../config/db'; 
import { CreateBookingData, Booking } from './booking.interface';


// calculate days
const calculateDays = (start: Date, end: Date): number => {

    const diffTime = Math.abs(end.getTime() - start.getTime());

    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

// create booking
export const createBooking = async (data: CreateBookingData, customerId: number): Promise<Booking> => {
    const { vehicle_id, rent_start_date, rent_end_date } = data;
    
    const startDate = new Date(rent_start_date);
    const endDate = new Date(rent_end_date);

    let client: PoolClient | undefined;

    try {

        client = await pool.connect(); 
        
        await client.query('BEGIN');
        
        const vehicleResult = await client.query(
            `SELECT daily_rent_price, availability_status FROM vehicles WHERE id = $1 FOR UPDATE`, 
            [vehicle_id]
        );

        const vehicle = vehicleResult.rows[0];

        if (!vehicle) {
            throw new Error('Vehicle not found.');
        }

        if (vehicle.availability_status !== 'available') {
            throw new Error('Vehicle is currently booked.');
        }

        const dailyPrice = parseFloat(vehicle.daily_rent_price);
        const rentalDays = calculateDays(startDate, endDate);
        
        if (rentalDays <= 0) {
             throw new Error('Rent end date must be after start date.');
        }

        const totalPrice = dailyPrice * rentalDays;


        const bookingResult = await client.query(
            `INSERT INTO bookings (customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status) 
             VALUES ($1, $2, $3, $4, $5, $6) 
             RETURNING *`,
            [customerId, vehicle_id, startDate, endDate, totalPrice, 'active']
        );


        await client.query(
            `UPDATE vehicles SET availability_status = $1 WHERE id = $2`,
            ['booked', vehicle_id]
        );

        await client.query('COMMIT');

        return bookingResult.rows[0] as Booking;

    } catch (error) {
        if (client) {
            await client.query('ROLLBACK');
        }
        throw error;
    } finally {
        if (client) {
            client.release();
        }
    }
};


// get booking
export const getBookings = async (customerId?: number): Promise<Booking[]> => {
    let queryText = `
        SELECT b.*, v.vehicle_name, u.name as customer_name
        FROM bookings b
        JOIN vehicles v ON b.vehicle_id = v.id
        JOIN users u ON b.customer_id = u.id
    `;
    let queryParams: any[] = [];
    
    if (customerId) {
        queryText += ` WHERE b.customer_id = $1`;
        queryParams.push(customerId);
    }
    
    queryText += ` ORDER BY b.rent_start_date DESC`;

    const result = await query(queryText, queryParams);
    return result.rows as Booking[];
};

//update booking
export const updateBookingStatus = async (bookingId: number, newStatus: 'cancelled' | 'returned'): Promise<Booking | null> => {
    
    let client: PoolClient | undefined;

    try {
        client = await pool.connect(); 
        
        await client.query('BEGIN');

        const bookingUpdateResult = await client.query(
            `UPDATE bookings SET status = $1, updated_at = NOW() WHERE id = $2 AND status != 'cancelled' RETURNING *`,
            [newStatus, bookingId]
        );
        
        const updatedBooking = bookingUpdateResult.rows[0];

        if (!updatedBooking) {
            await client.query('ROLLBACK');
            return null;
        }
        if (newStatus === 'cancelled' || newStatus === 'returned') {
            await client.query(
                `UPDATE vehicles SET availability_status = $1 WHERE id = $2`,
                ['available', updatedBooking.vehicle_id]
            );
        }

        await client.query('COMMIT');
        
        return updatedBooking as Booking;

    } catch (error) {
        if (client) {
            await client.query('ROLLBACK');
        }
        throw error;
    } finally {
        if (client) {
            client.release();
        }
    }
};

export const getBookingById = async (id: number): Promise<Booking | null> => {
     const result = await query(
        `SELECT * FROM bookings WHERE id = $1`,
        [id]
    );
    return result.rows[0] ? (result.rows[0] as Booking) : null;
};


// auto return
export const autoReturnExpiredBookings = async (): Promise<number> => {
    let client: PoolClient | undefined;
    let updatedCount: number = 0; 

    try {
        client = await pool.connect();
        await client.query('BEGIN');

        const expiredBookingsResult = await client.query(
            `SELECT id, vehicle_id FROM bookings 
             WHERE status = $1 AND rent_end_date < NOW() FOR UPDATE`,
            ['active']
        );
        
        const expiredBookings = expiredBookingsResult.rows;

        if (expiredBookings.length === 0) {
            await client.query('COMMIT');
            return 0;
        }


        const bookingIds = expiredBookings.map(b => b.id);
        const updateBookingQuery = `
            UPDATE bookings SET status = $1, updated_at = NOW() 
            WHERE id = ANY($2::int[])
        `;
        const updateBookingResult = await client.query(updateBookingQuery, ['returned', bookingIds]);
        
        updatedCount = updateBookingResult.rowCount ?? 0; 


        const vehicleIds = expiredBookings.map(b => b.vehicle_id);
        const updateVehicleQuery = `
            UPDATE vehicles SET availability_status = $1 
            WHERE id = ANY($2::int[])
        `;
        await client.query(updateVehicleQuery, ['available', vehicleIds]);

        await client.query('COMMIT');

        return updatedCount;

    } catch (error) {
        if (client) {
            await client.query('ROLLBACK');
        }
        throw error;
    } finally {
        if (client) {
            client.release();
        }
    }
};