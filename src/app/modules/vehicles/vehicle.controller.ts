import { Request, Response } from 'express';
import { createVehicle, deleteVehicle, getAllVehicles, getVehicleById, updateVehicle } from './vehicle.service';
import { CreateVehicle } from './vehicle.interface';

// add vehicle
export const addVehicle = async (req: Request, res: Response) => {
    try {
        const vehicleData: CreateVehicle = req.body;
        const { vehicle_name, type, registration_number, daily_rent_price } = vehicleData;

        if (!vehicle_name || !type || !registration_number || !daily_rent_price) {
            return res.status(400).json({ success: false, message: 'All required fields must be provided.' });
        }
        
        if (typeof daily_rent_price !== 'number' || daily_rent_price <= 0) {
            return res.status(400).json({ success: false, message: 'Daily rent price must be a positive number.' });
        }

        const newVehicle = await createVehicle(vehicleData);

        res.status(201).json({
            success: true,
            message: 'Vehicle added successfully',
            data: newVehicle
        });

    } catch (error: any) {
        if (error.code === '23505') { 
            return res.status(409).json({ success: false, message: 'Vehicle with this registration number already exists.' });
        }
        res.status(500).json({ success: false, message: 'Failed to add vehicle.', error: error.message });
    }
};

// available vehicles
export const getAvailableVehicles = async (req: Request, res: Response) => {
    try {
        const vehicles = await getAllVehicles();
        
        res.status(200).json({
            success: true,
            message: 'Available vehicles retrieved successfully',
            data: vehicles
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to retrieve vehicles.', error: error.message });
    }
};

// get vehicle
export const getVehicle = async (req: Request, res: Response) => {
    try {
        const vehicleId = parseInt(req.params.vehicleId!);

        if (isNaN(vehicleId)) {
            return res.status(400).json({ success: false, message: 'Invalid vehicle ID format.' });
        }

        const vehicle = await getVehicleById(vehicleId);

        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found.' });
        }

        res.status(200).json({
            success: true,
            message: 'Vehicle retrieved successfully',
            data: vehicle
        });

    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to retrieve vehicle.', error: error.message });
    }
};

// edit vehicle
export const editVehicle = async (req: Request, res: Response) => {
    try {
        const vehicleId = parseInt(req.params.vehicleId!);
        const updateData = req.body; 

        if (isNaN(vehicleId)) {
            return res.status(400).json({ success: false, message: 'Invalid vehicle ID format.' });
        }
        

        if (updateData.daily_rent_price && (typeof updateData.daily_rent_price !== 'number' || updateData.daily_rent_price <= 0)) {
             return res.status(400).json({ success: false, message: 'Daily rent price must be a positive number.' });
        }

        const updatedVehicle = await updateVehicle(vehicleId, updateData);

        if (!updatedVehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found or update failed.' });
        }

        res.status(200).json({
            success: true,
            message: 'Vehicle updated successfully',
            data: updatedVehicle
        });

    } catch (error: any) {
        if (error.code === '23505') { 
            return res.status(409).json({ success: false, message: 'Vehicle with this registration number already exists.' });
        }
        res.status(500).json({ success: false, message: 'Failed to update vehicle.', error: error.message });
    }
};

// remove vehicle
export const removeVehicle = async (req: Request, res: Response) => {
    try {
        const vehicleId = parseInt(req.params.vehicleId as string);

        if (isNaN(vehicleId)) {
            return res.status(400).json({ success: false, message: 'Invalid vehicle ID format.' });
        }

        const deleted = await deleteVehicle(vehicleId);

        if (deleted === false) {
             return res.status(400).json({ success: false, message: 'Cannot delete vehicle: Active or future bookings exist.' });
        }
        
        if (deleted === true) {
            res.status(200).json({
                success: true,
                message: 'Vehicle deleted successfully',
            });
        } else {
            
            res.status(404).json({ success: false, message: 'Vehicle not found.' });
        }

    } catch (error: any) {
        res.status(500).json({ success: false, message: 'Failed to delete vehicle.', error: error.message });
    }
};