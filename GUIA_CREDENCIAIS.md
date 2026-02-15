# Guia de Credenciais para Deploy

## 1. PRIVATE_KEY (Chave Privada)

O Foundry **não pode gerar** uma chave privada para você por questões de segurança. Você precisa de uma wallet Ethereum.

### Opções para obter uma chave privada:

#### Opção A: Usar MetaMask (Recomendado para iniciantes)
1. Instale a extensão MetaMask no navegador
2. Crie uma nova conta de teste
3. Exporte a chave privada:
   - Clique nos 3 pontos → "Detalhes da conta"
   - Clique em "Exportar chave privada"
   - Digite sua senha
   - Copie a chave privada (começa com `0x`)

#### Opção B: Gerar com Foundry (Apenas para testes locais)
Para testes locais, você pode usar o Anvil que gera chaves automaticamente.

#### Opção C: Usar cast wallet
```bash
cast wallet new
```
Isso criará uma nova wallet e mostrará a chave privada (GUARDE EM SEGREDO!)

⚠️ **IMPORTANTE**: 
- Use apenas wallets de TESTE
- Nunca use sua wallet principal
- Nunca compartilhe sua chave privada
- Para Sepolia, você precisa de ETH de teste na wallet

## 2. SEPOLIA_RPC_URL (URL do RPC)

Você precisa de uma URL de RPC para se conectar à rede Sepolia. Opções gratuitas:

### Opção A: Infura (Mais popular)
1. Acesse: https://infura.io/
2. Crie uma conta gratuita
3. Crie um novo projeto
4. Selecione "Ethereum" como rede
5. Copie a URL do endpoint (formato: `https://sepolia.infura.io/v3/SEU_PROJECT_ID`)

### Opção B: Alchemy
1. Acesse: https://www.alchemy.com/
2. Crie uma conta gratuita
3. Crie um novo app
4. Selecione "Ethereum" e "Sepolia" como rede
5. Copie a URL do endpoint

### Opção C: Public RPC (Menos confiável, mas funciona)
```
https://rpc.sepolia.org
```

## 3. ETHERSCAN_API_KEY (Opcional, mas recomendado)

Para verificar o contrato no Etherscan após o deploy:

1. Acesse: https://etherscan.io/
2. Crie uma conta gratuita
3. Vá em "API-KEYs" no menu
4. Crie uma nova API key
5. Copie a chave

## 4. Obter ETH de Teste na Sepolia

Você precisa de ETH de teste para pagar as taxas de gas:

- **Sepolia Faucet**: https://sepoliafaucet.com/
- **Alchemy Faucet**: https://sepoliafaucet.com/
- **Infura Faucet**: https://www.infura.io/faucet/sepolia

Cole o endereço da sua wallet e solicite ETH de teste.

## Testando Localmente Primeiro (SEM precisar de credenciais!)

Antes de fazer deploy na Sepolia, você pode testar localmente usando o Anvil:

```bash
# Terminal 1: Inicie o Anvil (blockchain local)
anvil

# Terminal 2: Faça o deploy local
forge script script/Deploy.s.sol:Deploy --rpc-url http://localhost:8545 --broadcast
```

O Anvil cria 10 contas de teste automaticamente com ETH, então você não precisa configurar nada!

