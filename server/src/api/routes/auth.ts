import { Router } from 'express';
import { pool } from '../database/init';

const router = Router();

// Register/Login with wallet
router.post('/wallet', async (req, res) => {
  try {
    const { walletAddress, playerName } = req.body;

    if (!walletAddress) {
      return res.status(400).json({ error: 'Wallet address required' });
    }

    // Check if player exists
    const existingPlayer = await pool.query(
      'SELECT * FROM players WHERE wallet_address = $1',
      [walletAddress]
    );

    if (existingPlayer.rows.length > 0) {
      // Update last login
      await pool.query(
        'UPDATE players SET last_login = CURRENT_TIMESTAMP WHERE wallet_address = $1',
        [walletAddress]
      );

      return res.json({
        player: existingPlayer.rows[0],
        message: 'Welcome back!',
      });
    }

    // Create new player
    const newPlayer = await pool.query(
      `INSERT INTO players (wallet_address, player_name)
       VALUES ($1, $2)
       RETURNING *`,
      [walletAddress, playerName || 'Player']
    );

    res.json({
      player: newPlayer.rows[0],
      message: 'Account created!',
    });
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

export default router;

// Location: server/src/api/routes/auth.ts
