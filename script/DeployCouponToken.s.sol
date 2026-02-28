// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {CouponToken} from "../src/CouponToken.sol";

/**
 * @title DeployCouponToken
 * @dev Script de deploy do token de cupom de desconto.
 *      - Anvil (local): rode sem --private-key (usa a primeira conta do Anvil).
 *      - Sepolia: use --rpc-url $SEPOLIA_RPC_URL --private-key $PRIVATE_KEY --broadcast
 */
contract DeployCouponToken is Script {
    string private constant TOKEN_NAME = "Cupom Desconto";
    string private constant TOKEN_SYMBOL = "CUPOM";

    function run() external returns (CouponToken) {
        uint256 deployerPrivateKey = vm.envOr("PRIVATE_KEY", uint256(0));
        if (deployerPrivateKey == 0) {
            vm.startBroadcast();
        } else {
            vm.startBroadcast(deployerPrivateKey);
        }

        CouponToken token = new CouponToken(TOKEN_NAME, TOKEN_SYMBOL);

        vm.stopBroadcast();

        console.log("CouponToken deployed at:", address(token));
        console.log("Name:", TOKEN_NAME);
        console.log("Symbol:", TOKEN_SYMBOL);
        console.log("Owner:", token.owner());
        console.log("Decimals:", token.decimals());

        return token;
    }
}
