// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test, console} from "forge-std/Test.sol";
import {CouponToken} from "../src/CouponToken.sol";

contract CouponTokenTest is Test {
    CouponToken public token;

    address public owner;
    address public user1;
    address public user2;
    address public merchant;

    string constant NAME = "Cupom Desconto";
    string constant SYMBOL = "CUPOM";

    event Redeemed(address indexed redeemer, address indexed business, uint256 amount);
    event MerchantAdded(address indexed merchant);
    event MerchantRemoved(address indexed merchant);

    function setUp() public {
        owner = address(this);
        user1 = makeAddr("user1");
        user2 = makeAddr("user2");
        merchant = makeAddr("merchant");

        token = new CouponToken(NAME, SYMBOL);
    }

    function test_Constructor_setsNameAndSymbol() public view {
        assertEq(token.name(), NAME);
        assertEq(token.symbol(), SYMBOL);
        assertEq(token.owner(), owner);
        assertEq(token.totalSupply(), 0);
        assertEq(token.decimals(), 0);
    }

    function test_Decimals_returnsZero() public view {
        assertEq(token.decimals(), 0);
    }

    function test_Mint_onlyOwner() public {
        token.mint(user1, 10);
        assertEq(token.balanceOf(user1), 10);
        assertEq(token.totalSupply(), 10);

        token.mint(user2, 5);
        assertEq(token.balanceOf(user2), 5);
        assertEq(token.totalSupply(), 15);
    }

    function test_Mint_revertsWhenNotOwner() public {
        vm.prank(user1);
        vm.expectRevert();
        token.mint(user2, 10);
    }

    function test_Redeem_success() public {
        token.mint(user1, 10);
        token.addMerchant(merchant);

        vm.prank(user1);
        vm.expectEmit(true, true, true, true);
        emit Redeemed(user1, merchant, 3);
        token.redeem(merchant, 3);

        assertEq(token.balanceOf(user1), 7);
        assertEq(token.totalSupply(), 7);
    }

    function test_Redeem_revertsWhenMerchantNotApproved() public {
        token.mint(user1, 10);

        vm.prank(user1);
        vm.expectRevert("CouponToken: business not approved");
        token.redeem(merchant, 1);
    }

    function test_Redeem_revertsWhenInsufficientBalance() public {
        token.mint(user1, 2);
        token.addMerchant(merchant);

        vm.prank(user1);
        vm.expectRevert("CouponToken: insufficient balance");
        token.redeem(merchant, 5);
    }

    function test_Redeem_revertsWhenAmountZero() public {
        token.mint(user1, 10);
        token.addMerchant(merchant);

        vm.prank(user1);
        vm.expectRevert("CouponToken: amount must be positive");
        token.redeem(merchant, 0);
    }

    function test_Redeem_revertsWhenPaused() public {
        token.mint(user1, 10);
        token.addMerchant(merchant);
        token.pause();

        vm.prank(user1);
        vm.expectRevert();
        token.redeem(merchant, 1);
    }

    function test_AddMerchant_onlyOwner() public {
        vm.expectEmit(true, true, true, true);
        emit MerchantAdded(merchant);
        token.addMerchant(merchant);

        assertTrue(token.approvedMerchants(merchant));

        vm.prank(user1);
        vm.expectRevert();
        token.addMerchant(makeAddr("other"));
    }

    function test_AddMerchant_revertsWhenZeroAddress() public {
        vm.expectRevert("CouponToken: zero address");
        token.addMerchant(address(0));
    }

    function test_AddMerchant_revertsWhenAlreadyApproved() public {
        token.addMerchant(merchant);
        vm.expectRevert("CouponToken: already approved");
        token.addMerchant(merchant);
    }

    function test_RemoveMerchant_onlyOwner() public {
        token.addMerchant(merchant);
        assertTrue(token.approvedMerchants(merchant));

        vm.expectEmit(true, true, true, true);
        emit MerchantRemoved(merchant);
        token.removeMerchant(merchant);

        assertFalse(token.approvedMerchants(merchant));

        token.addMerchant(merchant);
        vm.prank(user1);
        vm.expectRevert();
        token.removeMerchant(merchant);
    }

    function test_RemoveMerchant_revertsWhenNotMerchant() public {
        vm.expectRevert("CouponToken: not a merchant");
        token.removeMerchant(merchant);
    }

    function test_Pause_onlyOwner() public {
        token.pause();
        assertTrue(token.paused());

        vm.prank(user1);
        vm.expectRevert();
        token.unpause();
    }

    function test_Unpause_onlyOwner() public {
        token.pause();
        token.unpause();
        assertFalse(token.paused());

        vm.prank(user1);
        vm.expectRevert();
        token.pause();
    }

    function test_Pause_blocksMint() public {
        token.pause();
        vm.expectRevert();
        token.mint(user1, 1);
    }

    function test_Pause_blocksRedeem() public {
        token.mint(user1, 10);
        token.addMerchant(merchant);
        token.pause();

        vm.prank(user1);
        vm.expectRevert();
        token.redeem(merchant, 1);
    }

    function test_Unpause_restoresMintAndRedeem() public {
        token.mint(user1, 10);
        token.addMerchant(merchant);
        token.pause();
        token.unpause();

        token.mint(user2, 5);
        assertEq(token.balanceOf(user2), 5);

        vm.prank(user1);
        token.redeem(merchant, 2);
        assertEq(token.balanceOf(user1), 8);
    }

    function test_Redeem_onlyApprovedMerchant() public {
        address otherMerchant = makeAddr("otherMerchant");
        token.mint(user1, 10);
        token.addMerchant(merchant);
        // otherMerchant not added

        vm.prank(user1);
        vm.expectRevert("CouponToken: business not approved");
        token.redeem(otherMerchant, 1);
    }
}
