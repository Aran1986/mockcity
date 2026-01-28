// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title MockCityLand
 * @dev NFT contract for Mock City land parcels
 */
contract MockCityLand is ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;

    // Parcel structure
    struct Parcel {
        int256 x;
        int256 y;
        uint8 parcelType; // 0: residential, 1: commercial, 2: industrial, 3: event
        uint8 sizeWidth;
        uint8 sizeHeight;
        uint256 price;
        uint256 lastTaxPayment;
        bool taxPaid;
    }

    // Mapping from coordinates to token ID
    mapping(int256 => mapping(int256 => uint256)) public coordsToTokenId;
    
    // Mapping from token ID to parcel data
    mapping(uint256 => Parcel) public parcels;

    // Tax rate (1% per week)
    uint256 public constant TAX_RATE = 100; // 1%
    uint256 public constant TAX_PERIOD = 7 days;

    // Events
    event ParcelPurchased(
        uint256 indexed tokenId,
        address indexed owner,
        int256 x,
        int256 y,
        uint256 price
    );
    
    event TaxPaid(
        uint256 indexed tokenId,
        address indexed owner,
        uint256 amount
    );
    
    event ParcelAuctioned(
        uint256 indexed tokenId,
        address indexed previousOwner,
        address indexed newOwner,
        uint256 price
    );

    constructor() ERC721("Mock City Land", "LAND") Ownable(msg.sender) {}

    /**
     * @dev Purchase a parcel of land
     */
    function purchaseParcel(
        int256 x,
        int256 y,
        uint8 parcelType,
        uint8 sizeWidth,
        uint8 sizeHeight
    ) external payable returns (uint256) {
        require(coordsToTokenId[x][y] == 0, "Parcel already owned");
        require(parcelType <= 3, "Invalid parcel type");
        require(sizeWidth > 0 && sizeHeight > 0, "Invalid size");

        // Calculate price based on distance from center
        uint256 distance = sqrt(uint256(x * x + y * y));
        uint256 basePrice = 0.01 ether;
        uint256 price = basePrice + (distance * 0.0001 ether);

        require(msg.value >= price, "Insufficient payment");

        // Mint NFT
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();

        _safeMint(msg.sender, newTokenId);

        // Store parcel data
        parcels[newTokenId] = Parcel({
            x: x,
            y: y,
            parcelType: parcelType,
            sizeWidth: sizeWidth,
            sizeHeight: sizeHeight,
            price: price,
            lastTaxPayment: block.timestamp,
            taxPaid: true
        });

        coordsToTokenId[x][y] = newTokenId;

        // Refund excess payment
        if (msg.value > price) {
            payable(msg.sender).transfer(msg.value - price);
        }

        emit ParcelPurchased(newTokenId, msg.sender, x, y, price);

        return newTokenId;
    }

    /**
     * @dev Pay weekly tax on parcel
     */
    function payTax(uint256 tokenId) external payable {
        require(_ownerOf(tokenId) == msg.sender, "Not the owner");
        
        Parcel storage parcel = parcels[tokenId];
        uint256 taxAmount = (parcel.price * TAX_RATE) / 10000;

        require(msg.value >= taxAmount, "Insufficient tax payment");

        parcel.lastTaxPayment = block.timestamp;
        parcel.taxPaid = true;

        // Refund excess
        if (msg.value > taxAmount) {
            payable(msg.sender).transfer(msg.value - taxAmount);
        }

        emit TaxPaid(tokenId, msg.sender, taxAmount);
    }

    /**
     * @dev Check if parcel is delinquent (4+ weeks unpaid)
     */
    function isDelinquent(uint256 tokenId) public view returns (bool) {
        Parcel memory parcel = parcels[tokenId];
        return (block.timestamp - parcel.lastTaxPayment) > (TAX_PERIOD * 4);
    }

    /**
     * @dev Auction delinquent parcel
     */
    function auctionParcel(uint256 tokenId) external payable {
        require(isDelinquent(tokenId), "Parcel not delinquent");
        
        Parcel storage parcel = parcels[tokenId];
        uint256 auctionPrice = parcel.price / 2; // 50% discount

        require(msg.value >= auctionPrice, "Insufficient auction bid");

        address previousOwner = _ownerOf(tokenId);

        // Transfer to new owner
        _transfer(previousOwner, msg.sender, tokenId);

        // Reset tax status
        parcel.lastTaxPayment = block.timestamp;
        parcel.taxPaid = true;
        parcel.price = auctionPrice;

        // Refund excess
        if (msg.value > auctionPrice) {
            payable(msg.sender).transfer(msg.value - auctionPrice);
        }

        emit ParcelAuctioned(tokenId, previousOwner, msg.sender, auctionPrice);
    }

    /**
     * @dev Get parcel details
     */
    function getParcel(uint256 tokenId) external view returns (Parcel memory) {
        return parcels[tokenId];
    }

    /**
     * @dev Get token ID from coordinates
     */
    function getTokenIdFromCoords(int256 x, int256 y) external view returns (uint256) {
        return coordsToTokenId[x][y];
    }

    /**
     * @dev Withdraw contract balance (only owner)
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        payable(owner()).transfer(balance);
    }

    /**
     * @dev Calculate square root (for distance calculation)
     */
    function sqrt(uint256 x) internal pure returns (uint256) {
        if (x == 0) return 0;
        uint256 z = (x + 1) / 2;
        uint256 y = x;
        while (z < y) {
            y = z;
            z = (x / z + z) / 2;
        }
        return y;
    }
}

// Location: smart-contracts/contracts/MockCityLand.sol
