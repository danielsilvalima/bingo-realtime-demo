import api from './client'
import type { User, Transaction } from '../types'

export const getProfile = () => api.get<User>('/profile').then((r) => r.data)

export const updateProfile = (data: Partial<User>) =>
  api.put<{ user: User }>('/profile', data).then((r) => r.data)

export const getTransactions = (page = 1) =>
  api.get<{ data: Transaction[]; meta: unknown }>(`/profile/transactions?page=${page}`).then((r) => r.data)

export const demoCredit = () =>
  api.post<{ message: string; newBalance: number }>('/profile/demo-credit').then((r) => r.data)
