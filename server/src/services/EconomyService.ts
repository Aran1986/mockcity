import { Pool } from 'pg';

export class EconomyService {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  async getPlayerBalance(walletAddress: string): Promise<number> {
    const result = await this.pool.query(
      'SELECT coins FROM players WHERE wallet_address = $1',
      [walletAddress]
    );

    return result.rows[0]?.coins || 0;
  }

  async addCoins(walletAddress: string, amount: number): Promise<boolean> {
    try {
      await this.pool.query(
        'UPDATE players SET coins = coins + $1 WHERE wallet_address = $2',
        [amount, walletAddress]
      );
      return true;
    } catch (error) {
      console.error('Error adding coins:', error);
      return false;
    }
  }

  async deductCoins(walletAddress: string, amount: number): Promise<boolean> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      const balance = await this.getPlayerBalance(walletAddress);
      if (balance < amount) {
        throw new Error('Insufficient balance');
      }

      await client.query(
        'UPDATE players SET coins = coins - $1 WHERE wallet_address = $2',
        [amount, walletAddress]
      );

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error deducting coins:', error);
      return false;
    } finally {
      client.release();
    }
  }

  async transferCoins(
    fromWallet: string,
    toWallet: string,
    amount: number
  ): Promise<boolean> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Deduct from sender
      const senderBalance = await this.getPlayerBalance(fromWallet);
      if (senderBalance < amount) {
        throw new Error('Insufficient balance');
      }

      await client.query(
        'UPDATE players SET coins = coins - $1 WHERE wallet_address = $2',
        [amount, fromWallet]
      );

      // Add to receiver
      await client.query(
        'UPDATE players SET coins = coins + $1 WHERE wallet_address = $2',
        [amount, toWallet]
      );

      // Log transaction
      await client.query(
        `INSERT INTO transactions (from_player, to_player, transaction_type, amount)
         VALUES ($1, $2, $3, $4)`,
        [fromWallet, toWallet, 'transfer', amount]
      );

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error transferring coins:', error);
      return false;
    } finally {
      client.release();
    }
  }
}

// Location: server/src/services/EconomyService.ts
