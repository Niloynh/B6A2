export interface User {
  name: string;
  email: string;
  password?: string; 
  phone: string;
  role: 'admin' | 'customer';
}

export interface AuthCredentials {
  email: string;
  password: string;
}