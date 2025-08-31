// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Fund {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    // allow donations
    function donate() public payable {
        require(msg.value > 0, "Must send some ETH");
    }

    // withdraw only by owner
    function withdraw(uint256 amount) public {
        require(msg.sender == owner, "Not owner");
        require(amount <= address(this).balance, "Insufficient balance");

        (bool success, ) = payable(owner).call{value: amount}("");
        require(success, "Transfer failed");
    }
}
