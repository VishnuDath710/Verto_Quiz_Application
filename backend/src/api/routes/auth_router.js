// src/api/routes/auth_router.js
import { Router } from 'express';
import { register, login, logout } from '../controllers/auth_controller.js'; // add logout

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout); // NEW: Logout route

export default router;