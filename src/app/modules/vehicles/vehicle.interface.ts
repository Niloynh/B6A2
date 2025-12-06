export interface Vehicle {
    id: number;
    vehicle_name: string;
    type: 'car' | 'bike' | 'van' | 'SUV';
    registration_number: string;
    daily_rent_price: number;
    availability_status: 'available' | 'booked';
    created_at: Date;
    updated_at: Date;
}


export type CreateVehicle = Omit<Vehicle, 'id' | 'created_at' | 'updated_at' | 'availability_status'>;