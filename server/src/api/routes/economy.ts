import { Router } from 'express';
import { EconomyService } from '../services/EconomyService';

const router = Router();
const economyService = new EconomyService();

// Get player balance
router.get('/balance/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const balance = await economyService.getPlayerBalance(walletAddress);
    res.json({ balance });
  } catch (error) {
    console.error('Error fetching balance:', error);
    res.status(500).json({ error: 'Failed to fetch balance' });
  }
});

// Transfer coins
router.post('/transfer', async (req, res) => {
  try {
    const { fromWallet, toWallet, amount } = req.body;
    
    if (!fromWallet || !toWallet || !amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }
    
    const success = await economyService.transferCoins(fromWallet, toWallet, amount);
    
    if (!success) {
      return res.status(400).json({ error: 'Transfer failed' });
    }
    
    res.json({ message: 'Transfer successful' });
  } catch (error) {
    console.error('Error transferring coins:', error);
    res.status(500).json({ error: 'Failed to transfer coins' });
  }
});

export default router;

// Location: server/src/api/routes/economy.ts
