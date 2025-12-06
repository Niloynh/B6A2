import { Request, Response } from 'express';
import { registerUser, authenticateUser } from './auth.service';

// user sign up
export const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided.' });
    }
    
    if (password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const newUser = await registerUser({ name, email, password, phone, role });

    res.status(201).json({ 
        success: true, 
        message: 'User registered successfully', 
        data: newUser 
    });
  } catch (error: any) {
    if (error.code === '23505') { 
        return res.status(409).json({ success: false, message: 'User with this email already exists.' });
    }
    res.status(500).json({ success: false, message: 'Failed to register user.', error: error.message });
  }
};

// user sign in
export const signin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const result = await authenticateUser({ email, password });

    if (!result) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }


    res.status(200).json({
      success: true,
      message: 'User logged in successfully',
      data: { 
          token: result.token,
          user: result.user 
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to login.', error: error.message });
  }
};