import api from './client'
import type { User } from '../types'

export interface LoginResponse {
  user: User
  token: string
  expiresAt: string
}

export const login = (email: string, password: string) =>
  api.post<LoginResponse>('/auth/login', { email, password }).then((r) => r.data)

export const register = (fullName: string, email: string, password: string) =>
  api.post<LoginResponse>('/auth/register', { fullName, email, password }).then((r) => r.data)

export const logout = () => api.post('/auth/logout')

export const me = () => api.get<User>('/auth/me').then((r) => r.data)
