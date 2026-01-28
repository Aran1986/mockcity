import { Router } from 'express';
import { QuestService } from '../services/QuestService';

const router = Router();
const questService = new QuestService();

// Get all available quests
router.get('/available', async (req, res) => {
  try {
    const quests = await questService.getAvailableQuests();
    res.json(quests);
  } catch (error) {
    console.error('Error fetching quests:', error);
    res.status(500).json({ error: 'Failed to fetch quests' });
  }
});

// Get player's active quests
router.get('/player/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const quests = await questService.getPlayerQuests(walletAddress);
    res.json(quests);
  } catch (error) {
    console.error('Error fetching player quests:', error);
    res.status(500).json({ error: 'Failed to fetch player quests' });
  }
});

// Start a quest
router.post('/start', async (req, res) => {
  try {
    const { walletAddress, questId } = req.body;
    
    const success = await questService.startQuest(walletAddress, questId);
    
    if (!success) {
      return res.status(400).json({ error: 'Failed to start quest' });
    }
    
    res.json({ message: 'Quest started successfully' });
  } catch (error) {
    console.error('Error starting quest:', error);
    res.status(500).json({ error: 'Failed to start quest' });
  }
});

// Update quest progress
router.put('/progress', async (req, res) => {
  try {
    const { walletAddress, questId, progress } = req.body;
    
    const success = await questService.updateQuestProgress(walletAddress, questId, progress);
    
    if (!success) {
      return res.status(400).json({ error: 'Failed to update progress' });
    }
    
    res.json({ message: 'Progress updated successfully' });
  } catch (error) {
    console.error('Error updating quest progress:', error);
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

// Complete a quest
router.post('/complete', async (req, res) => {
  try {
    const { walletAddress, questId } = req.body;
    
    const rewards = await questService.completeQuest(walletAddress, questId);
    
    if (!rewards) {
      return res.status(400).json({ error: 'Failed to complete quest' });
    }
    
    res.json({ message: 'Quest completed!', rewards });
  } catch (error) {
    console.error('Error completing quest:', error);
    res.status(500).json({ error: 'Failed to complete quest' });
  }
});

export default router;

// Location: server/src/api/routes/quest.ts
