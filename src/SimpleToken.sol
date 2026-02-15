// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title SimpleToken
 * @dev Token ERC20 simples usando OpenZeppelin
 * @notice Este contrato cria um token ERC20 com nome, símbolo e supply inicial definidos no deploy
 */
contract SimpleToken is ERC20 {
    /**
     * @dev Construtor do token
     * @param name Nome do token
     * @param symbol Símbolo do token
     * @param initialSupply Supply inicial do token (será mintado para o deployer)
     */
    constructor(
        string memory name,
        string memory symbol,
        uint256 initialSupply
    ) ERC20(name, symbol) {
        // Faz mint do supply inicial para o endereço que faz o deploy
        _mint(msg.sender, initialSupply);
    }
}

