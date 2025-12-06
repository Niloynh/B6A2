// Booking data structure
export interface Booking {
    id: number;
    customer_id: number;
    vehicle_id: number;
    rent_start_date: Date;
    rent_end_date: Date;
    total_price: number;
    status: 'active' | 'cancelled' | 'returned';
    created_at: Date;
    updated_at: Date;
}

export type CreateBookingData = Omit<Booking, 'id' | 'total_price' | 'status' | 'created_at' | 'updated_at' | 'customer_id'> & {
    vehicleId: number;
    rent_start_date: string; 
    rent_end_date: string;   
};


export interface BookingReturnData {
    status: 'returned';
}