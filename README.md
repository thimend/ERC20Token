# SimpleToken - Token ERC20 com Foundry

Um token ERC20 simples implementado usando Foundry e OpenZeppelin, pronto para deploy na rede de teste Sepolia.

## 📋 Pré-requisitos

- [Foundry](https://book.getfoundry.sh/getting-started/installation) instalado
- Uma wallet com ETH na rede Sepolia (para pagar as taxas de gas)
- Uma URL de RPC para a rede Sepolia (Infura, Alchemy, etc.)

## 🚀 Instalação

1. Clone o repositório:
```bash
git clone <seu-repositorio>
cd ERC20Token
```

2. Instale as dependências:
```bash
forge install
```

3. Configure as variáveis de ambiente:
```bash
cp env.example .env
```

4. Edite o arquivo `.env` e adicione suas credenciais:
```env
PRIVATE_KEY=sua_chave_privada_aqui
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/seu_project_id
ETHERSCAN_API_KEY=sua_api_key_do_etherscan (opcional)
```

⚠️ **IMPORTANTE**: Nunca compartilhe sua chave privada! Use apenas uma wallet de teste.

## 🏗️ Estrutura do Projeto

```
ERC20Token/
├── foundry.toml          # Configuração do Foundry
├── .env                  # Variáveis de ambiente (não versionado)
├── env.example           # Exemplo de variáveis de ambiente
├── .gitignore            # Arquivos ignorados pelo git
├── README.md             # Este arquivo
├── script/               # Scripts de deploy
│   └── Deploy.s.sol      # Script de deploy do token
    └── src/                  # Contratos Solidity
        ├── SimpleToken.sol   # Contrato ERC20 basico
        └── BMEToken.sol      # Contrato com mecanica Burn-Mint Equilibrium
```

## 📝 Contrato

O `SimpleToken` é um contrato ERC20 simples que:
- Herda de `ERC20` do OpenZeppelin
- Define nome, símbolo e supply inicial no construtor
- Faz mint do supply total para o endereço que faz o deploy

### Parâmetros do Token

Os parâmetros padrão no script de deploy são:
- **Nome**: "Simple Token"
- **Símbolo**: "STK"
- **Supply Inicial**: 1.000.000 tokens (com 18 decimais)

Você pode modificar esses valores no arquivo `script/Deploy.s.sol`.

## BMEToken (Burn-Mint Equilibrium)

O `BMEToken` implementa um mecanismo de equilibrio entre inflacao e deflacao:

- Burn proporcional em cada transferencia (`burnRateBps`)
- Mint constante por epoch (`mintPerEpoch`)
- Epoch baseado em blocos (`epochBlocks`)
- Historico auditavel por epoch (`burnPerEpoch` e `txPerEpoch`)

### Parametros iniciais do BMEToken

- **Nome**: "BMEToken"
- **Simbolo**: "BME"
- **Burn rate**: 50 bps (0.5%)
- **Mint por epoch**: 7 tokens (18 decimais)
- **Epoch**: 5 blocos (aprox. 1 minuto com ~12s/bloco)
- **Emissao aproximada**: 7 tokens/min, 420 tokens/hora, 10080 tokens/dia

### Regra economica (configuracao atual)

#### Emissao (Mint)

- **Epoch**: 1 minuto
- **Mint por epoch**: 7 tokens
- **Total emitido por dia**: **10080 tokens/dia**
- Formula: `7 * 60 * 24 = 10080`

#### Queima (Burn)

- **Taxa de queima**: `burnRateBps = 50` (**0,5%** por transferencia)
- Para uma transferencia de valor `A`:
  - `burn = A * 0,005`
  - `valor_liquido = A - burn`
- Queima diaria estimada:
  - `burn_dia = volume_transacionado_dia * 0,005`

#### Meta para ser neutro (Burn = Mint)

- Equilibrio quando `burn_dia = mint_dia`
- `volume_dia * 0,005 = 10080`
- **Meta neutra de volume**: **2016000 tokens/dia**

#### Fica deflacionario a partir de

- Quando `burn_dia > mint_dia`
- Portanto: **`volume_transacionado_dia > 2016000 tokens/dia`**

Resumo:
- **< 2016000/dia**: inflacionario
- **= 2016000/dia**: neutro
- **> 2016000/dia**: deflacionario

### Exemplo de comportamento BME

- **Alta atividade**: maior volume de transacoes gera mais burn e tende a tornar o token deflacionario.
- **Baixa atividade**: burn menor que o mint por epoch tende a manter comportamento inflacionario.

Ponto de equilibrio:

`volume * (burnRateBps / 10000) = mintPerEpoch`

## 🔨 Compilação

Para compilar o contrato:

```bash
forge build
```

## 🧪 Testes

Para executar os testes:

```bash
forge test
```

Para testar somente o contrato BME:

```bash
forge test --match-path "test/*BME*.sol"
```

## 📤 Deploy na Sepolia

### 1. Verificar o Script

Antes de fazer o deploy, você pode simular a execução:

```bash
forge script script/Deploy.s.sol:Deploy --rpc-url $SEPOLIA_RPC_URL --broadcast --verify
```

### 2. Deploy Real

Para fazer o deploy real na rede Sepolia:

```bash
forge script script/Deploy.s.sol:Deploy \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

### Deploy do BMEToken

Para fazer deploy do contrato BME:

```bash
forge script script/DeployBMEToken.s.sol:DeployBMEToken \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

Ou usando o arquivo `.env`:

```bash
source .env
forge script script/Deploy.s.sol:Deploy \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

### 3. Deploy sem Verificação

Se você não quiser verificar o contrato no Etherscan:

```bash
forge script script/Deploy.s.sol:Deploy \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast
```

### 4. Deploy do CouponToken (token de cupom)

Contrato: `CouponToken` — token ERC-20 burnável de cupom de desconto (mint só owner, redeem com estabelecimentos aprovados, pause/unpause).

**Carregar variáveis do `.env` e publicar na Sepolia:**

```bash
export PRIVATE_KEY=$(grep '^PRIVATE_KEY=' .env | head -1 | cut -d= -f2-)
export SEPOLIA_RPC_URL=$(grep '^SEPOLIA_RPC_URL=' .env | head -1 | cut -d= -f2-)
forge script script/DeployCouponToken.s.sol \
  --rpc-url "$SEPOLIA_RPC_URL" \
  --private-key "$PRIVATE_KEY" \
  --broadcast
```

**Com verificação no Etherscan** (preencha `ETHERSCAN_API_KEY` no `.env`):

```bash
export PRIVATE_KEY=$(grep '^PRIVATE_KEY=' .env | head -1 | cut -d= -f2-)
export SEPOLIA_RPC_URL=$(grep '^SEPOLIA_RPC_URL=' .env | head -1 | cut -d= -f2-)
export ETHERSCAN_API_KEY=$(grep '^ETHERSCAN_API_KEY=' .env | head -1 | cut -d= -f2-)
forge script script/DeployCouponToken.s.sol \
  --rpc-url "$SEPOLIA_RPC_URL" \
  --private-key "$PRIVATE_KEY" \
  --broadcast \
  --verify \
  --etherscan-api-key "$ETHERSCAN_API_KEY"
```

**RPCs alternativos** (se `https://rpc.sepolia.org` estiver indisponível, use no `.env`):

- Alchemy: `https://eth-sepolia.g.alchemy.com/v2/<YOUR_API_KEY>`
- Infura: `https://sepolia.infura.io/v3/<YOUR_PROJECT_ID>`
- QuickNode: use a URL do seu endpoint Sepolia

## ✅ Verificação do Contrato no Etherscan

Após o deploy, o contrato será automaticamente verificado se você usar a flag `--verify` e fornecer a `ETHERSCAN_API_KEY`.

Alternativamente, você pode verificar manualmente:

```bash
forge verify-contract \
  <ENDERECO_DO_CONTRATO> \
  src/SimpleToken.sol:SimpleToken \
  --etherscan-api-key $ETHERSCAN_API_KEY \
  --chain sepolia
```

## 💡 Uso do Token

Após o deploy, você pode interagir com o token usando `cast` ou qualquer interface compatível com ERC20.

### Exemplos com Cast

```bash
# Verificar o balance de um endereço
cast call <ENDERECO_DO_CONTRATO> "balanceOf(address)" <ENDERECO> --rpc-url $SEPOLIA_RPC_URL

# Verificar o nome do token
cast call <ENDERECO_DO_CONTRATO> "name()" --rpc-url $SEPOLIA_RPC_URL

# Verificar o símbolo do token
cast call <ENDERECO_DO_CONTRATO> "symbol()" --rpc-url $SEPOLIA_RPC_URL

# Verificar o supply total
cast call <ENDERECO_DO_CONTRATO> "totalSupply()" --rpc-url $SEPOLIA_RPC_URL
```

## 🔍 Obter ETH de Teste

Para obter ETH de teste na Sepolia, você pode usar:

- [Sepolia Faucet](https://sepoliafaucet.com/)
- [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
- [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)

## 📚 Recursos

- [Foundry Book](https://book.getfoundry.sh/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)
- [Ethereum Sepolia Testnet](https://sepolia.dev/)
- [Etherscan Sepolia](https://sepolia.etherscan.io/)

## 📄 Licença

Este projeto está sob a licença MIT.

## ⚠️ Avisos

- Este é um contrato de exemplo para fins educacionais
- Sempre faça auditorias de segurança antes de usar em produção
- Use apenas wallets de teste com fundos limitados
- Nunca compartilhe suas chaves privadas
