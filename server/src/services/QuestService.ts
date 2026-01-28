import { Pool } from 'pg';

interface Quest {
  id: string;
  title: string;
  description: string;
  questType: string;
  rewardCoins: number;
  rewardItem: any;
  requirements: any;
  active: boolean;
}

export class QuestService {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  async getAvailableQuests(): Promise<Quest[]> {
    const result = await this.pool.query(
      'SELECT * FROM quests WHERE active = true'
    );

    return result.rows.map(this.formatQuest);
  }

  async getPlayerQuests(walletAddress: string): Promise<any[]> {
    const result = await this.pool.query(
      `SELECT pq.*, q.* 
       FROM player_quests pq
       JOIN quests q ON pq.quest_id = q.id
       WHERE pq.player_id = $1`,
      [walletAddress]
    );

    return result.rows;
  }

  async startQuest(walletAddress: string, questId: string): Promise<boolean> {
    try {
      await this.pool.query(
        `INSERT INTO player_quests (player_id, quest_id, status, progress)
         VALUES ($1, $2, $3, $4)`,
        [walletAddress, questId, 'active', JSON.stringify({})]
      );
      return true;
    } catch (error) {
      console.error('Error starting quest:', error);
      return false;
    }
  }

  async updateQuestProgress(
    walletAddress: string,
    questId: string,
    progress: any
  ): Promise<boolean> {
    try {
      await this.pool.query(
        `UPDATE player_quests 
         SET progress = $1 
         WHERE player_id = $2 AND quest_id = $3`,
        [JSON.stringify(progress), walletAddress, questId]
      );
      return true;
    } catch (error) {
      console.error('Error updating quest progress:', error);
      return false;
    }
  }

  async completeQuest(walletAddress: string, questId: string): Promise<any> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Get quest details
      const questResult = await client.query(
        'SELECT * FROM quests WHERE id = $1',
        [questId]
      );

      const quest = questResult.rows[0];

      // Award coins
      if (quest.reward_coins > 0) {
        await client.query(
          'UPDATE players SET coins = coins + $1 WHERE wallet_address = $2',
          [quest.reward_coins, walletAddress]
        );
      }

      // Award item
      if (quest.reward_item) {
        await client.query(
          `INSERT INTO inventory (player_id, item_type, item_data)
           VALUES ($1, $2, $3)`,
          [walletAddress, 'quest_reward', quest.reward_item]
        );
      }

      // Mark quest as completed
      await client.query(
        `UPDATE player_quests 
         SET status = 'completed', completed_at = CURRENT_TIMESTAMP
         WHERE player_id = $1 AND quest_id = $2`,
        [walletAddress, questId]
      );

      await client.query('COMMIT');

      return {
        coins: quest.reward_coins,
        item: quest.reward_item,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error completing quest:', error);
      return null;
    } finally {
      client.release();
    }
  }

  private formatQuest(row: any): Quest {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      questType: row.quest_type,
      rewardCoins: row.reward_coins,
      rewardItem: row.reward_item,
      requirements: row.requirements,
      active: row.active,
    };
  }
}

// Location: server/src/services/QuestService.ts
