import { Router } from 'express';
import jwt from 'jsonwebtoken';
import db from '../database.js';
import { User } from '../types.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'parking-system-secret-key';

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  db.get(
    "SELECT * FROM users WHERE username = ? AND password_hash = ?",
    [username, password],
    (err, user: User) => {
      if (err) {
        return res.status(500).json({ success: false, message: '服务器错误' });
      }
      
      if (!user) {
        return res.status(401).json({ success: false, message: '用户名或密码错误' });
      }
      
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        }
      });
    }
  );
});

export default router;
