# Mock City - Project Structure

## Technology Stack
- Frontend: React + Three.js (React Three Fiber)
- Backend: Node.js + Express
- Database: PostgreSQL + Redis
- Blockchain: Web3.js + Ethers.js
- Storage: IPFS for 3D assets
- Multiplayer: Socket.IO
- Authentication: JWT + Web3 Wallet

## Directory Structure
```
mock-city/
├── client/                    # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Avatar/
│   │   │   ├── World/
│   │   │   ├── UI/
│   │   │   ├── Builder/
│   │   │   └── Social/
│   │   ├── systems/
│   │   │   ├── Movement/
│   │   │   ├── Multiplayer/
│   │   │   ├── Land/
│   │   │   └── Economy/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── utils/
│   └── public/
├── server/                    # Node.js Backend
│   ├── src/
│   │   ├── api/
│   │   ├── services/
│   │   ├── blockchain/
│   │   └── database/
│   └── config/
└── smart-contracts/          # Solidity Contracts
    ├── contracts/
    └── scripts/
```
