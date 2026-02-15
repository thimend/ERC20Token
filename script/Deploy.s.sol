// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {SimpleToken} from "../src/SimpleToken.sol";

/**
 * @title Deploy
 * @dev Script de deploy do SimpleToken para rede de teste Sepolia
 */
contract Deploy is Script {
    // Parâmetros do token
    string private constant TOKEN_NAME = "TokeNomics Aula 1 (Grupo - Thiago - Gustavo e Leandro)";
    string private constant TOKEN_SYMBOL = "TKN";
    uint256 private constant INITIAL_SUPPLY = 1000000 * 10 ** 18; // 1 milhão de tokens com 18 decimais

    function run() external returns (SimpleToken) {
        // Obtém a chave privada do ambiente
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        // Inicia o broadcast para a rede especificada
        vm.startBroadcast(deployerPrivateKey);

        // Faz deploy do contrato
        SimpleToken token = new SimpleToken(TOKEN_NAME, TOKEN_SYMBOL, INITIAL_SUPPLY);

        // Para o broadcast
        vm.stopBroadcast();

        // Log do endereço do contrato deployado
        console.log("Token deployed at:", address(token));
        console.log("Name:", TOKEN_NAME);
        console.log("Symbol:", TOKEN_SYMBOL);
        console.log("Initial Supply:", INITIAL_SUPPLY);

        return token;
    }
}

