import { Router } from 'express';
import { addVehicle, editVehicle, getAvailableVehicles, getVehicle, removeVehicle } from './vehicle.controller';
import { auth, authorize } from '../../middleware/auth';

const router = Router();

router.post('/', auth, authorize(['admin']), addVehicle);

router.get('/', getAvailableVehicles);

router.get('/:vehicleId', getVehicle); 

router.put(
    '/:vehicleId', 
    auth, 
    authorize(['admin']), 
    editVehicle
);

router.delete(
    '/:vehicleId', 
    auth, 
    authorize(['admin']), 
    removeVehicle
);

export const vehicleRoutes = router;