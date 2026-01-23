// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ConcertTicket is ERC721, Ownable {
    uint256 public constant TICKET_PRICE = 0.000002 ether;  // 非常便宜，方便测试
    uint256 public nextTokenId = 1;
    
    // 构造函数
    constructor() ERC721("Concert Ticket", "TICKET") Ownable(msg.sender) {}
    
    // 购买门票（支付后自动 mint）
    function mint() public payable {
        require(msg.value >= TICKET_PRICE, "Insufficient payment");
        
        uint256 tokenId = nextTokenId;
        nextTokenId++;
        
        _safeMint(msg.sender, tokenId);
    }
    
    // 提取合约中的钱到你的钱包（使用安全的 call 方法）
    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        // ✅ 使用推荐的 call 方法而不是 transfer
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Transfer failed");
    }
    
    // 查询合约余额
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    // 查询已 mint 的总数
    function totalMinted() public view returns (uint256) {
        return nextTokenId - 1;
    }
}
