# Mock City - Virtual Reality Metaverse

## Stack
- Frontend: React + Three.js (React Three Fiber)
- Backend: Node.js + Express + Socket.IO
- Database: PostgreSQL + Redis
- Blockchain: Ethereum/Polygon + Solidity
- Storage: IPFS

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+

### Installation

```bash
# Clone repository
git clone <your-repo-url>
cd mock-city

# Install client
cd client
npm install

# Install server
cd ../server
npm install

# Setup database
createdb mockcity
```

### Environment Configuration
```bash
cp .env.example .env
# Edit .env with your configuration
```

### Run Development

```bash
# Terminal 1 - Server
cd server
npm run dev

# Terminal 2 - Client
cd client
npm run dev
```

### Build Production

```bash
# Client
cd client
npm run build

# Server
cd server
npm run build
npm start
```

## Project Structure

```
mock-city/
├── client/           # React frontend
├── server/           # Node.js backend
├── smart-contracts/  # Solidity contracts
└── docs/            # Documentation
```

## Districts
1. Genesis Plaza - Central hub
2. Neon District - Cyberpunk zone
3. Green Forest Zone - Nature area
4. Industrial Megastructure - Factory district
5. Crystal Spires - High-tech towers
6. Sunken Boardwalk - Venice-style canals
7. Wasteland - Post-apocalyptic
8. Outer Rim - Wild West frontier

## Features
- ✅ 3D World Exploration
- ✅ Multiplayer (Socket.IO)
- ✅ Land Ownership (NFT)
- ✅ Building System
- ✅ Quest System
- ✅ Economy & Trading
- ✅ Supply Drops
- ✅ District Instances

## License
MIT
