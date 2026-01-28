import { Router } from 'express';
import { pool } from '../database/init';

const router = Router();

// Get player profile
router.get('/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;

    const result = await pool.query(
      'SELECT * FROM players WHERE wallet_address = $1',
      [walletAddress]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Player not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching player:', error);
    res.status(500).json({ error: 'Failed to fetch player' });
  }
});

// Update player stats
router.put('/:walletAddress/stats', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const { coins, level, experience, styleScore } = req.body;

    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (coins !== undefined) {
      updates.push(`coins = $${paramCount++}`);
      values.push(coins);
    }
    if (level !== undefined) {
      updates.push(`level = $${paramCount++}`);
      values.push(level);
    }
    if (experience !== undefined) {
      updates.push(`experience = $${paramCount++}`);
      values.push(experience);
    }
    if (styleScore !== undefined) {
      updates.push(`style_score = $${paramCount++}`);
      values.push(styleScore);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    values.push(walletAddress);

    const result = await pool.query(
      `UPDATE players SET ${updates.join(', ')} WHERE wallet_address = $${paramCount} RETURNING *`,
      values
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating player:', error);
    res.status(500).json({ error: 'Failed to update player' });
  }
});

// Get player inventory
router.get('/:walletAddress/inventory', async (req, res) => {
  try {
    const { walletAddress } = req.params;

    const result = await pool.query(
      'SELECT * FROM inventory WHERE player_id = $1',
      [walletAddress]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

export default router;

// Location: server/src/api/routes/player.ts
