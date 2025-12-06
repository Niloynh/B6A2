import { query } from '../../../config/db';
import { User, AuthCredentials } from './auth.interface'; 
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';


const BCRYPT_SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');
const JWT_SECRET = process.env.JWT_SECRET || 'default_secret';

const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
};

// register user
export const registerUser = async (userData: User): Promise<Omit<User, 'password'>> => {
  const { name, email, password, phone, role } = userData;

  const hashedPassword = await hashPassword(password!);

  const result = await query(
    `INSERT INTO users (name, email, password, phone, role) 
     VALUES ($1, $2, $3, $4, $5) 
     RETURNING id, name, email, phone, role`,
    [name, email.toLowerCase(), hashedPassword, phone, role || 'customer']
  );

  return result.rows[0];
};


// user authenticate
export const authenticateUser = async ({ email, password }: AuthCredentials): Promise<{ token: string; user: Omit<User, 'password'> } | null> => {
  
  const userResult = await query(
    `SELECT id, name, email, phone, password, role FROM users WHERE email = $1`,
    [email.toLowerCase()]
  );

  const user = userResult.rows[0];
  if (!user) {
    return null; 
  }

  // Compare password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return null; 
  }


  const token = jwt.sign(
    { userId: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: '1d' }
  );

  const { password: _, ...userWithoutPassword } = user;

  return { 
      token, 
      user: userWithoutPassword 
  };
};