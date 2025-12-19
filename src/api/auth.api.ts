import { api } from './axios';

export const requestOtp = (email: string) =>
  api.post('/auth/request-otp', { email });

export const verifyOtp = (
  email: string,
  otp: string,
  username?: string
) =>
  api.post('/auth/verify-otp', { email, otp, username });

export const fetchMe = () =>
  api.get('/auth/me');
