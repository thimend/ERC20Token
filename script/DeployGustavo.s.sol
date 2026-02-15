// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {SimpleToken} from "../src/SimpleToken.sol";

/**
 * @title DeployGustavo
 * @dev Script de deploy do token para Gustavo
 */
contract DeployGustavo is Script {
    string private constant TOKEN_NAME = "Tokenomics - Gustavo";
    string private constant TOKEN_SYMBOL = "TKN";
    uint256 private constant INITIAL_SUPPLY = 1000000 * 10 ** 18; // 1 milhão de tokens com 18 decimais

    function run() external returns (SimpleToken) {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        SimpleToken token = new SimpleToken(TOKEN_NAME, TOKEN_SYMBOL, INITIAL_SUPPLY);

        vm.stopBroadcast();

        console.log("Token deployed at:", address(token));
        console.log("Name:", TOKEN_NAME);
        console.log("Symbol:", TOKEN_SYMBOL);
        console.log("Initial Supply:", INITIAL_SUPPLY);

        return token;
    }
}

