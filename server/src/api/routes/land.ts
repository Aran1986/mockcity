import { Router } from 'express';
import { LandService } from '../services/LandService';

const router = Router();
const landService = new LandService();

// Get all parcels owned by player
router.get('/player/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const parcels = await landService.getPlayerParcels(walletAddress);
    res.json(parcels);
  } catch (error) {
    console.error('Error fetching parcels:', error);
    res.status(500).json({ error: 'Failed to fetch parcels' });
  }
});

// Get specific parcel
router.get('/parcel/:x/:y', async (req, res) => {
  try {
    const x = parseInt(req.params.x);
    const y = parseInt(req.params.y);
    
    const parcel = await landService.getParcel(x, y);
    
    if (!parcel) {
      return res.status(404).json({ error: 'Parcel not found' });
    }
    
    res.json(parcel);
  } catch (error) {
    console.error('Error fetching parcel:', error);
    res.status(500).json({ error: 'Failed to fetch parcel' });
  }
});

// Purchase parcel
router.post('/purchase', async (req, res) => {
  try {
    const { walletAddress, x, y, type } = req.body;
    
    const parcel = await landService.purchaseParcel(walletAddress, x, y, type);
    
    if (!parcel) {
      return res.status(400).json({ error: 'Failed to purchase parcel' });
    }
    
    res.json(parcel);
  } catch (error) {
    console.error('Error purchasing parcel:', error);
    res.status(500).json({ error: 'Failed to purchase parcel' });
  }
});

// Update buildings on parcel
router.put('/parcel/:x/:y/buildings', async (req, res) => {
  try {
    const x = parseInt(req.params.x);
    const y = parseInt(req.params.y);
    const { walletAddress, buildings } = req.body;
    
    const success = await landService.updateBuildings(walletAddress, x, y, buildings);
    
    if (!success) {
      return res.status(400).json({ error: 'Failed to update buildings' });
    }
    
    res.json({ message: 'Buildings updated successfully' });
  } catch (error) {
    console.error('Error updating buildings:', error);
    res.status(500).json({ error: 'Failed to update buildings' });
  }
});

// Pay parcel tax
router.post('/parcel/:x/:y/pay-tax', async (req, res) => {
  try {
    const x = parseInt(req.params.x);
    const y = parseInt(req.params.y);
    const { walletAddress } = req.body;
    
    const success = await landService.payTax(walletAddress, x, y);
    
    if (!success) {
      return res.status(400).json({ error: 'Failed to pay tax' });
    }
    
    res.json({ message: 'Tax paid successfully' });
  } catch (error) {
    console.error('Error paying tax:', error);
    res.status(500).json({ error: 'Failed to pay tax' });
  }
});

export default router;

// Location: server/src/api/routes/land.ts
