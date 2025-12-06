import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { authRoutes } from './app/modules/auth/auth.route';
import { vehicleRoutes } from './app/modules/vehicles/vehicle.route';
import { userRoutes } from './app/modules/users/user.route';
import { bookingRoutes } from './app/modules/bookings/booking.route';

const app: Application = express();

app.use(express.json());
app.use(cors());


app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/vehicles', vehicleRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/bookings', bookingRoutes);

app.get('/', (req: Request, res: Response) => {
  res.send('System API is Working...');
});



export default app;