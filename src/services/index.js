import api from './api';
export const authService = { login:(d)=>api.post('/auth/login',d), register:(d)=>api.post('/auth/register',d), getMe:()=>api.get('/auth/me'), updateMe:(d)=>api.put('/auth/me',d) };
export const bugService  = { getAll:(p)=>api.get('/bugs',{params:p}), getById:(id)=>api.get(`/bugs/${id}`), create:(d)=>api.post('/bugs',d), update:(id,d)=>api.put(`/bugs/${id}`,d), delete:(id)=>api.delete(`/bugs/${id}`), getStats:()=>api.get('/bugs/stats') };
export const notifService= { getAll:()=>api.get('/notifications'), markRead:(id)=>api.patch(`/notifications/${id}/read`), markAllRead:()=>api.patch('/notifications/read-all'), delete:(id)=>api.delete(`/notifications/${id}`), clearAll:()=>api.delete('/notifications') };
export const userService = { getAll:()=>api.get('/users') };
