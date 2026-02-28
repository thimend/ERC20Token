// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {ERC20Pausable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CouponToken
 * @dev Token ERC-20 burnável de cupom de desconto. Apenas o owner pode mint.
 *      Resgates (redeem) queimam tokens e registram o estabelecimento para auditoria.
 * @notice Cupons com denominação inteira: 1 token = 1 cupom (decimals = 0).
 */
contract CouponToken is ERC20, ERC20Burnable, ERC20Pausable, Ownable {
    /// @dev Lista de estabelecimentos aprovados que podem receber cupons no redeem.
    mapping(address => bool) public approvedMerchants;

    /// @dev Emitido quando cupons são resgatados em um estabelecimento (auditoria).
    event Redeemed(address indexed redeemer, address indexed business, uint256 amount);
    /// @dev Emitido quando um estabelecimento é adicionado à lista aprovada.
    event MerchantAdded(address indexed merchant);
    /// @dev Emitido quando um estabelecimento é removido da lista aprovada.
    event MerchantRemoved(address indexed merchant);

    /**
     * @dev Construtor do token de cupom.
     * @param name_ Nome do token.
     * @param symbol_ Símbolo do token.
     */
    constructor(
        string memory name_,
        string memory symbol_
    ) ERC20(name_, symbol_) Ownable(msg.sender) {}

    /**
     * @dev Retorna 0 decimais: 1 token = 1 cupom.
     */
    function decimals() public view virtual override returns (uint8) {
        return 0;
    }

    /**
     * @notice Cria novos cupons e envia para um endereço. Apenas o owner pode chamar.
     * @param to Destinatário dos cupons.
     * @param amount Quantidade de cupons (unidades inteiras).
     */
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    /**
     * @notice Resgata cupons em um estabelecimento parceiro. Queima os tokens e registra o resgate.
     * @param business Endereço do estabelecimento que aceita o cupom (deve estar aprovado).
     * @param amount Quantidade de cupons a resgatar.
     */
    function redeem(address business, uint256 amount) external whenNotPaused {
        require(approvedMerchants[business], "CouponToken: business not approved");
        require(amount > 0, "CouponToken: amount must be positive");
        require(balanceOf(msg.sender) >= amount, "CouponToken: insufficient balance");

        _burn(msg.sender, amount);
        emit Redeemed(msg.sender, business, amount);
    }

    /**
     * @notice Adiciona um estabelecimento à lista de parceiros aprovados. Apenas o owner.
     * @param merchant Endereço do estabelecimento.
     */
    function addMerchant(address merchant) external onlyOwner {
        require(merchant != address(0), "CouponToken: zero address");
        require(!approvedMerchants[merchant], "CouponToken: already approved");
        approvedMerchants[merchant] = true;
        emit MerchantAdded(merchant);
    }

    /**
     * @notice Remove um estabelecimento da lista de parceiros aprovados. Apenas o owner.
     * @param merchant Endereço do estabelecimento.
     */
    function removeMerchant(address merchant) external onlyOwner {
        require(approvedMerchants[merchant], "CouponToken: not a merchant");
        approvedMerchants[merchant] = false;
        emit MerchantRemoved(merchant);
    }

    /**
     * @notice Pausa o contrato (bloqueia transferências, mint e redeem). Apenas o owner.
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @notice Despausa o contrato. Apenas o owner.
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    function _update(address from, address to, uint256 value) internal override(ERC20, ERC20Pausable) {
        super._update(from, to, value);
    }
}
