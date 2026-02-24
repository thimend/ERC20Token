// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title BMEToken
 * @notice Burn-Mint Equilibrium: mint constante + burn proporcional ao volume de transacoes
 */
contract BMEToken is ERC20, Ownable {
    // 1 BPS = 0.01%. Ex: 50 = 0.5%
    // Esta taxa define quanto de cada transferencia sera queimado, conectando diretamente atividade de uso com pressao deflacionaria.
    uint256 public burnRateBps = 50;

    // Tokens mintados por epoch (18 decimais)
    // Este valor e constante por janela temporal e representa a "forca inflacionaria base" do modelo BME.
    uint256 public mintPerEpoch = 7 * 10 ** 18;

    // Duracao de epoch em blocos
    // A escolha deste valor controla a granularidade temporal do mecanismo de emissao.
    uint256 public epochBlocks = 5;

    // Bloco de referencia do ultimo mint por epoch efetivamente contabilizado.
    uint256 public lastMintBlock;
    // Epoch logico atual, incrementado quando ha passagem de tempo suficiente entre epochs.
    uint256 public currentEpoch;
    // Acumulador historico de todos os tokens queimados desde o deploy.
    uint256 public totalBurned;
    // Acumulador historico de todos os tokens emitidos (incluindo mint inicial).
    uint256 public totalMinted;

    // Mapeia epoch => total queimado naquele epoch para auditoria e analise de atividade.
    mapping(uint256 => uint256) public burnPerEpoch;
    // Mapeia epoch => quantidade de transferencias (transacoes de token) registradas naquele epoch.
    mapping(uint256 => uint256) public txPerEpoch;

    // Emitido toda vez que uma transferencia real dispara burn, informando quem enviou, quanto queimou e em qual epoch.
    event BurnOnTransfer(address indexed from, uint256 amount, uint256 epoch);
    // Emitido quando um mint de epoch ocorre, com referencia ao burn do epoch anterior para facilitar leitura de equilibrio.
    event EpochMint(uint256 indexed epoch, uint256 minted, uint256 burnedLastEpoch);
    // Emitido quando governanca altera taxa de burn.
    event BurnRateUpdated(uint256 oldRate, uint256 newRate);
    // Emitido quando governanca altera emissao fixa por epoch.
    event MintRateUpdated(uint256 oldRate, uint256 newRate);
    // Emitido quando governanca altera tamanho do epoch em blocos.
    event EpochBlocksUpdated(uint256 oldEpochBlocks, uint256 newEpochBlocks);

    /**
     * @notice Inicializa o BMEToken com supply inicial e estado base do mecanismo BME.
     * @dev O valor `initialSupply` e informado em unidades de token (nao em wei), sendo convertido internamente
     *      para 18 casas decimais. O deployer se torna owner e recebe todo o supply inicial.
     * @param initialSupply Quantidade inicial de tokens inteiros a ser emitida no deploy.
     */
    constructor(uint256 initialSupply) ERC20("BMEToken", "BME") Ownable(msg.sender) {
        // Converte supply inicial informado em unidades inteiras de token para unidade base (wei de token com 18 casas).
        uint256 initialSupplyWei = initialSupply * 10 ** decimals();
        // Minta o supply inicial para o deployer (owner inicial), estabelecendo liquidez de partida.
        _mint(msg.sender, initialSupplyWei);
        // Define marco temporal inicial para calculo de passagem de epochs.
        lastMintBlock = block.number;
        // Registra o mint inicial no acumulador total de emissao historica.
        totalMinted = initialSupplyWei;
    }

    /**
     * @notice Hook interno central do ERC20, sobrescrito para aplicar a logica BME em transferencias reais.
     * @dev Em transferencias comuns (`from` e `to` diferentes de zero), o contrato:
     *      1) tenta executar mint de epochs vencidos;
     *      2) calcula burn proporcional;
     *      3) queima e transfere o valor liquido.
     *      Em mint/burn internos, o fluxo padrao do ERC20 e preservado.
     * @param from Endereco remetente.
     * @param to Endereco destinatario.
     * @param amount Valor bruto da movimentacao.
     */
    function _update(address from, address to, uint256 amount) internal override {
        // Considera transferencia "regular" apenas quando nao e mint (from == 0) nem burn (to == 0).
        bool isRegularTransfer = from != address(0) && to != address(0);

        // Logica BME so e aplicada em transferencias reais com valor positivo.
        if (isRegularTransfer && amount > 0) {
            // Antes de processar a transferencia, tenta executar mint de epochs vencidos para manter cronologia correta.
            _tryEpochMint();

            // Conta 1 transacao para o epoch corrente independentemente de burn ser zero por arredondamento.
            txPerEpoch[currentEpoch] += 1;

            // Calcula burn proporcional em bps (base 10.000) sobre o valor bruto da transferencia.
            uint256 burnAmount = (amount * burnRateBps) / 10_000;
            // So executa trilha de burn se valor calculado for > 0.
            if (burnAmount > 0) {
                // Acumula burn daquele epoch para analise historica de dinamica de uso.
                burnPerEpoch[currentEpoch] += burnAmount;
                // Acumula burn global para metricas gerais de deflacao.
                totalBurned += burnAmount;

                // Evento detalhado para indexadores acompanharem burn em tempo real.
                emit BurnOnTransfer(from, burnAmount, currentEpoch);

                // Primeiro remove (queima) do remetente a fracao de burn.
                super._update(from, address(0), burnAmount);
                // Depois transfere apenas o valor liquido ao destinatario.
                super._update(from, to, amount - burnAmount);
                // Interrompe aqui para nao executar a chamada padrao ao final (evita dupla movimentacao).
                return;
            }
        }

        // Fluxo padrao para mint, burn interno ou transferencia sem burn efetivo (ex.: valor muito pequeno).
        super._update(from, to, amount);
    }

    /**
     * @notice Verifica se ha epochs completos pendentes e executa o mint constante para cada um.
     * @dev Implementa catch-up temporal: se varios epochs passaram sem transferencias, todos sao processados
     *      em sequencia para manter consistencia economica e historica de emissao.
     */
    function _tryEpochMint() internal {
        // Calcula quantos blocos passaram desde o ultimo mint contabilizado.
        uint256 blocksSinceLastMint = block.number - lastMintBlock;
        // Traduz blocos passados em quantidade inteira de epochs completos decorridos.
        uint256 epochsElapsed = blocksSinceLastMint / epochBlocks;

        // Se nenhum epoch completo passou, nao ha emissao a fazer.
        if (epochsElapsed == 0) return;

        // Processa cada epoch pendente para fazer catch-up exato sem perder historico temporal.
        for (uint256 i = 0; i < epochsElapsed; i++) {
            // Determina indice do epoch sendo processado nesta iteracao.
            uint256 epochIndex = currentEpoch + i;
            // Emissao por epoch e fixa por definicao do modelo (constante).
            uint256 mintAmount = mintPerEpoch;
            // Referencia burn do epoch anterior para enriquecer evento de telemetria economica.
            uint256 burnedLastEpoch = epochIndex == 0 ? 0 : burnPerEpoch[epochIndex - 1];

            // Emite evento de mint com contexto de equilibrio (mint atual vs burn passado).
            emit EpochMint(epochIndex, mintAmount, burnedLastEpoch);

            // Minta para o owner (governanca/tesouraria), conforme politica definida.
            _mint(owner(), mintAmount);
            // Atualiza contador global de emissao total.
            totalMinted += mintAmount;
        }

        // Avanca ancora temporal proporcionalmente ao numero de epochs processados.
        lastMintBlock += epochsElapsed * epochBlocks;
        // Avanca epoch logico atual para refletir processamento completo de todos os atrasados.
        currentEpoch += epochsElapsed;
    }

    /**
     * @notice Atualiza a taxa de burn por transferencia (em BPS).
     * @dev Restrito ao owner. Mantem limite maximo de 10% (1000 BPS) para reduzir risco de configuracao abusiva.
     * @param newRateBps Nova taxa de burn em basis points.
     */
    function setBurnRate(uint256 newRateBps) external onlyOwner {
        // Limita burn maximo em 10% para evitar configuracoes destrutivas de tokenomics.
        require(newRateBps <= 1_000, "BME: Burn rate max 10%");
        // Evento de alteracao para rastreabilidade de governanca on-chain.
        emit BurnRateUpdated(burnRateBps, newRateBps);
        // Persiste nova taxa de burn.
        burnRateBps = newRateBps;
    }

    /**
     * @notice Atualiza a quantidade emitida em cada epoch.
     * @dev Restrito ao owner. Mudancas afetam apenas mints futuros, nao alterando historico passado.
     * @param newRate Nova emissao fixa por epoch (em unidade base do token).
     */
    function setMintPerEpoch(uint256 newRate) external onlyOwner {
        // Publica alteracao antes de persistir para facilitar monitoramento de parametro economico.
        emit MintRateUpdated(mintPerEpoch, newRate);
        // Atualiza emissao fixa por epoch.
        mintPerEpoch = newRate;
    }

    /**
     * @notice Atualiza a duracao do epoch em blocos.
     * @dev Restrito ao owner. O valor deve ser maior que zero para evitar divisao invalida no calculo de epochs.
     * @param newEpochBlocks Novo tamanho do epoch em blocos.
     */
    function setEpochBlocks(uint256 newEpochBlocks) external onlyOwner {
        // Impede epoch zero, que quebraria divisao e logica temporal do contrato.
        require(newEpochBlocks > 0, "BME: Invalid epoch");
        // Emite evento para auditoria de alteracao da janela temporal.
        emit EpochBlocksUpdated(epochBlocks, newEpochBlocks);
        // Aplica novo tamanho de epoch em blocos.
        epochBlocks = newEpochBlocks;
    }

    /**
     * @notice Retorna um snapshot consolidado do estado economico do modelo BME.
     * @return epoch Epoch logico atual.
     * @return supply Supply atual do token.
     * @return burned Total historico queimado.
     * @return minted Total historico emitido.
     * @return netInflation Diferenca liquida `minted - burned` (negativo = deflacao liquida).
     * @return burnThisEpoch Burn acumulado no epoch atual.
     * @return txThisEpoch Quantidade de transferencias registradas no epoch atual.
     */
    function bmeStatus()
        external
        view
        returns (
            uint256 epoch,
            uint256 supply,
            uint256 burned,
            uint256 minted,
            int256 netInflation,
            uint256 burnThisEpoch,
            uint256 txThisEpoch
        )
    {
        // Epoch atualmente contabilizado pelo motor BME.
        epoch = currentEpoch;
        // Supply atual do ERC20.
        supply = totalSupply();
        // Total queimado historico.
        burned = totalBurned;
        // Total emitido historico.
        minted = totalMinted;
        // Diferenca liquida: positivo inflacionario, negativo deflacionario.
        netInflation = int256(totalMinted) - int256(totalBurned);
        // Burn acumulado no epoch corrente.
        burnThisEpoch = burnPerEpoch[currentEpoch];
        // Quantidade de transferencias registradas no epoch corrente.
        txThisEpoch = txPerEpoch[currentEpoch];
    }

    /**
     * @notice Simula quanto seria queimado para um valor de transferencia informado.
     * @dev Funcao apenas de leitura, util para interfaces e estimativas off-chain.
     * @param amount Valor bruto hipotetico da transferencia.
     * @return Quantidade de tokens que seria queimada com a taxa atual.
     */
    function previewBurn(uint256 amount) external view returns (uint256) {
        // Funcao utilitaria para frontend/simulacao: estima burn sem alterar estado.
        return (amount * burnRateBps) / 10_000;
    }

    /**
     * @notice Informa quantos blocos faltam para o proximo mint de epoch.
     * @dev Se o bloco atual ja alcancou o limiar do proximo epoch, retorna zero.
     * @return Quantidade de blocos restantes ate o proximo mint.
     */
    function blocksUntilNextMint() external view returns (uint256) {
        // Calcula bloco alvo do proximo mint de epoch.
        uint256 nextMintBlock = lastMintBlock + epochBlocks;
        // Se ja passou (ou esta no mesmo bloco), retorno e zero.
        if (block.number >= nextMintBlock) return 0;
        // Caso contrario, retorna diferenca de blocos restantes.
        return nextMintBlock - block.number;
    }
}
