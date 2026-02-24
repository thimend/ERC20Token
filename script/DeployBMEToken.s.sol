// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {BMEToken} from "../src/BMEToken.sol";

/**
 * @title DeployBMEToken
 * @dev Script de deploy do BMEToken para rede de teste
 */
contract DeployBMEToken is Script {
    uint256 private constant INITIAL_SUPPLY = 1_000_000; // em tokens (18 decimais aplicados no contrato)

    function run() external returns (BMEToken) {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        BMEToken token = new BMEToken(INITIAL_SUPPLY);

        vm.stopBroadcast();

        console.log("BMEToken deployed at:", address(token));
        console.log("Name:", token.name());
        console.log("Symbol:", token.symbol());
        console.log("Initial Supply (raw):", token.totalSupply());
        console.log("Burn Rate (bps):", token.burnRateBps());
        console.log("Mint Per Epoch:", token.mintPerEpoch());
        console.log("Epoch Blocks:", token.epochBlocks());
        console.log("Approx Mint per Hour (~12s block):", uint256(42) * 10 ** 18);
        console.log("Approx Mint per Day (~12s block):", uint256(1008) * 10 ** 18);

        return token;
    }
}
