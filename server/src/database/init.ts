import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/mockcity',
});

export async function initDatabase() {
  const client = await pool.connect();

  try {
    // Create tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS players (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        wallet_address VARCHAR(42) UNIQUE NOT NULL,
        player_name VARCHAR(50) NOT NULL,
        coins BIGINT DEFAULT 1000,
        level INTEGER DEFAULT 1,
        experience INTEGER DEFAULT 0,
        style_score INTEGER DEFAULT 0,
        avatar_config JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS parcels (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        x INTEGER NOT NULL,
        y INTEGER NOT NULL,
        owner VARCHAR(42) REFERENCES players(wallet_address),
        type VARCHAR(20) NOT NULL,
        size_width INTEGER DEFAULT 1,
        size_height INTEGER DEFAULT 1,
        buildings JSONB DEFAULT '[]',
        price BIGINT NOT NULL,
        tax_paid BOOLEAN DEFAULT TRUE,
        last_tax_payment TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(x, y)
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS buildings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        parcel_id UUID REFERENCES parcels(id),
        building_type VARCHAR(50) NOT NULL,
        ipfs_hash VARCHAR(100),
        status VARCHAR(20) DEFAULT 'active',
        earnings_rate INTEGER DEFAULT 0,
        last_earning TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS quests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(100) NOT NULL,
        description TEXT,
        quest_type VARCHAR(50) NOT NULL,
        reward_coins INTEGER DEFAULT 0,
        reward_item JSONB,
        requirements JSONB NOT NULL,
        active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS player_quests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        player_id VARCHAR(42) REFERENCES players(wallet_address),
        quest_id UUID REFERENCES quests(id),
        status VARCHAR(20) DEFAULT 'active',
        progress JSONB DEFAULT '{}',
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS inventory (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        player_id VARCHAR(42) REFERENCES players(wallet_address),
        item_type VARCHAR(50) NOT NULL,
        item_data JSONB NOT NULL,
        quantity INTEGER DEFAULT 1,
        acquired_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        from_player VARCHAR(42),
        to_player VARCHAR(42),
        transaction_type VARCHAR(50) NOT NULL,
        amount BIGINT,
        item_data JSONB,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS supply_drops (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        x FLOAT NOT NULL,
        y FLOAT NOT NULL,
        z FLOAT NOT NULL,
        contents JSONB NOT NULL,
        claimed_by VARCHAR(42),
        spawned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP NOT NULL
      );
    `);

    // Create indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_parcels_owner ON parcels(owner);
      CREATE INDEX IF NOT EXISTS idx_parcels_coords ON parcels(x, y);
      CREATE INDEX IF NOT EXISTS idx_player_quests_player ON player_quests(player_id);
      CREATE INDEX IF NOT EXISTS idx_inventory_player ON inventory(player_id);
    `);

    console.log('Database tables created successfully');

    // Insert sample quests
    await insertSampleQuests(client);
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
}

async function insertSampleQuests(client: any) {
  const sampleQuests = [
    {
      title: 'Welcome to Mock City',
      description: 'Explore 5 different districts to get familiar with the city',
      quest_type: 'exploration',
      reward_coins: 500,
      requirements: JSON.stringify({ districts_visited: 5 }),
    },
    {
      title: 'First Steps',
      description: 'Walk 1000 meters in the city',
      quest_type: 'movement',
      reward_coins: 300,
      requirements: JSON.stringify({ distance: 1000 }),
    },
    {
      title: 'Social Butterfly',
      description: 'Take a photo with 10 different players',
      quest_type: 'social',
      reward_coins: 500,
      requirements: JSON.stringify({ photos_with_players: 10 }),
    },
    {
      title: 'Treasure Hunter',
      description: 'Claim 5 Supply Drops',
      quest_type: 'collection',
      reward_coins: 400,
      requirements: JSON.stringify({ supply_drops_claimed: 5 }),
    },
    {
      title: 'Land Owner',
      description: 'Purchase your first parcel of land',
      quest_type: 'purchase',
      reward_coins: 1000,
      requirements: JSON.stringify({ parcels_owned: 1 }),
    },
  ];

  for (const quest of sampleQuests) {
    await client.query(
      `INSERT INTO quests (title, description, quest_type, reward_coins, requirements)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT DO NOTHING`,
      [quest.title, quest.description, quest.quest_type, quest.reward_coins, quest.requirements]
    );
  }

  console.log('Sample quests inserted');
}

export { pool };

// Location: server/src/database/init.ts
