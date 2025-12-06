import { query } from '../../../config/db';
import { CreateVehicle, Vehicle } from './vehicle.interface';

const UPDATEABLE_FIELDS = [
    'vehicle_name',
    'type',
    'registration_number',
    'daily_rent_price',
    'availability_status'
];


// create vehicle
export const createVehicle = async (vehicleData: CreateVehicle): Promise<Vehicle> => {
    const { vehicle_name, type, registration_number, daily_rent_price } = vehicleData;

    const priceString = String(daily_rent_price);

    const result = await query(
        `INSERT INTO vehicles (vehicle_name, type, registration_number, daily_rent_price) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
        [vehicle_name, type, registration_number, priceString]
    );

    return result.rows[0] as Vehicle;
};

// get all vehicles
export const getAllVehicles = async (): Promise<Vehicle[]> => {
    const result = await query(
        `SELECT id, vehicle_name, type, registration_number, daily_rent_price, availability_status 
         FROM vehicles 
         WHERE availability_status = $1`,
        ['available']
    );

    return result.rows as Vehicle[];
};

// get vehicle by id
export const getVehicleById = async (id: number): Promise<Vehicle | null> => {
    const result = await query(
        `SELECT * FROM vehicles WHERE id = $1`,
        [id]
    );
    return result.rows[0] ? (result.rows[0] as Vehicle) : null;
};

// update vehicle
export const updateVehicle = async (
    id: number, 
    updateData: Partial<CreateVehicle & { availability_status: 'available' | 'booked' }>
): Promise<Vehicle | null> => {
    
    const updates: string[] = [];
    const queryParams: (string | number)[] = [];
    let paramIndex = 1;
    
    for (const key of Object.keys(updateData) as (keyof typeof updateData)[]) {
        if (UPDATEABLE_FIELDS.includes(key) && updateData[key] !== undefined && updateData[key] !== null) {
            updates.push(`${key} = $${paramIndex}`);
            
   
            const value = key === 'daily_rent_price' ? String(updateData[key]) : updateData[key];
            
            queryParams.push(value as string | number);
            paramIndex++;
        }
    }
    
    if (updates.length === 0) {
  
        return getVehicleById(id);
    }

    
    queryParams.push(id);
 
    const queryText = `
        UPDATE vehicles 
        SET ${updates.join(', ')}, updated_at = NOW() 
        WHERE id = $${paramIndex} 
        RETURNING *
    `;
    
    const result = await query(queryText, queryParams);

    return result.rows[0] ? (result.rows[0] as Vehicle) : null;
};

export const deleteVehicle = async (id: number): Promise<boolean> => {
    const bookingCheck = await query(
        `SELECT COUNT(*) FROM bookings 
         WHERE vehicle_id = $1 AND (status = 'active' OR rent_end_date > NOW())`,
        [id]
    );

 
    const activeBookings = parseInt(bookingCheck.rows[0]?.count || '0', 10);

    if (activeBookings > 0) {
        return false;
    }

    const result = await query(
        `DELETE FROM vehicles WHERE id = $1 RETURNING id`,
        [id]
    );

 
    return result.rowCount !== null && result.rowCount > 0;
};