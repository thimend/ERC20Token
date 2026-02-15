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
    └── SimpleToken.sol  # Contrato do token ERC20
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
