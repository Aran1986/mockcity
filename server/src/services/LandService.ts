import { Pool } from 'pg';

interface Parcel {
  id: string;
  x: number;
  y: number;
  owner: string; // wallet address
  type: 'residential' | 'commercial' | 'industrial' | 'event';
  size: { width: number; height: number };
  buildings: string[]; // IPFS hashes
  taxPaid: boolean;
  lastTaxPayment: Date;
  price: number;
}

export class LandService {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  async purchaseParcel(
    walletAddress: string,
    x: number,
    y: number,
    type: Parcel['type']
  ): Promise<Parcel | null> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Check if parcel is available
      const existingParcel = await client.query(
        'SELECT * FROM parcels WHERE x = $1 AND y = $2',
        [x, y]
      );

      if (existingParcel.rows.length > 0) {
        throw new Error('Parcel already owned');
      }

      // Calculate price based on distance from center
      const distance = Math.sqrt(x * x + y * y);
      const basePrice = 1000;
      const price = Math.floor(basePrice + distance * 10);

      // Create parcel
      const result = await client.query(
        `INSERT INTO parcels (x, y, owner, type, size_width, size_height, price, tax_paid, last_tax_payment)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [x, y, walletAddress, type, 1, 1, price, true, new Date()]
      );

      // Deduct coins from player
      await client.query(
        'UPDATE players SET coins = coins - $1 WHERE wallet_address = $2',
        [price, walletAddress]
      );

      await client.query('COMMIT');

      return this.formatParcel(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error purchasing parcel:', error);
      return null;
    } finally {
      client.release();
    }
  }

  async getPlayerParcels(walletAddress: string): Promise<Parcel[]> {
    const result = await this.pool.query(
      'SELECT * FROM parcels WHERE owner = $1',
      [walletAddress]
    );

    return result.rows.map(this.formatParcel);
  }

  async getParcel(x: number, y: number): Promise<Parcel | null> {
    const result = await this.pool.query(
      'SELECT * FROM parcels WHERE x = $1 AND y = $2',
      [x, y]
    );

    if (result.rows.length === 0) return null;
    return this.formatParcel(result.rows[0]);
  }

  async updateBuildings(
    walletAddress: string,
    x: number,
    y: number,
    buildings: string[]
  ): Promise<boolean> {
    const result = await this.pool.query(
      `UPDATE parcels 
       SET buildings = $1 
       WHERE x = $2 AND y = $3 AND owner = $4
       RETURNING *`,
      [JSON.stringify(buildings), x, y, walletAddress]
    );

    return result.rowCount ? result.rowCount > 0 : false;
  }

  async payTax(walletAddress: string, x: number, y: number): Promise<boolean> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Get parcel
      const parcel = await this.getParcel(x, y);
      if (!parcel || parcel.owner !== walletAddress) {
        throw new Error('Parcel not found or not owned by player');
      }

      // Calculate tax (1% of parcel price)
      const tax = Math.floor(parcel.price * 0.01);

      // Deduct coins
      await client.query(
        'UPDATE players SET coins = coins - $1 WHERE wallet_address = $2',
        [tax, walletAddress]
      );

      // Update parcel
      await client.query(
        `UPDATE parcels 
         SET tax_paid = true, last_tax_payment = $1 
         WHERE x = $2 AND y = $3`,
        [new Date(), x, y]
      );

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error paying tax:', error);
      return false;
    } finally {
      client.release();
    }
  }

  async checkTaxes(): Promise<void> {
    // Run weekly to check for unpaid taxes
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const result = await this.pool.query(
      'SELECT * FROM parcels WHERE last_tax_payment < $1',
      [weekAgo]
    );

    // Mark parcels as tax delinquent
    for (const row of result.rows) {
      await this.pool.query(
        'UPDATE parcels SET tax_paid = false WHERE id = $1',
        [row.id]
      );
    }
  }

  async auctionDelinquentParcels(): Promise<void> {
    // Find parcels with 4 weeks of unpaid taxes
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

    const result = await this.pool.query(
      'SELECT * FROM parcels WHERE tax_paid = false AND last_tax_payment < $1',
      [fourWeeksAgo]
    );

    // TODO: Implement auction system
    console.log(`${result.rows.length} parcels ready for auction`);
  }

  private formatParcel(row: any): Parcel {
    return {
      id: row.id,
      x: row.x,
      y: row.y,
      owner: row.owner,
      type: row.type,
      size: {
        width: row.size_width,
        height: row.size_height,
      },
      buildings: row.buildings ? JSON.parse(row.buildings) : [],
      taxPaid: row.tax_paid,
      lastTaxPayment: row.last_tax_payment,
      price: row.price,
    };
  }
}

// Location: server/src/services/LandService.ts
