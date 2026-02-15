# Passo a Passo: Deploy do Token na Sepolia

Este guia mostra como gerar uma wallet, obter ETH de teste e fazer o deploy do token na rede Sepolia.

## 📋 Pré-requisitos

- Foundry instalado
- Terminal aberto no diretório do projeto

---

## Passo 1: Gerar uma Nova Wallet

### 1.1. Execute o comando para criar uma nova wallet:

```bash
cast wallet new
```

### 1.2. Você verá uma saída similar a esta:

```
Successfully created new keypair.
Address: 0x1234567890123456789012345678901234567890
Private Key: 0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
```

### 1.3. ⚠️ IMPORTANTE: Guarde essas informações em segurança!

- **Address**: Este é o endereço da sua wallet (público, pode compartilhar)
- **Private Key**: Esta é a chave privada (NUNCA compartilhe!)

### 1.4. Copie o endereço (Address) - você precisará dele no próximo passo

---

## Passo 2: Obter ETH de Teste na Sepolia

### 2.1. Acesse um faucet da Sepolia

Você pode usar qualquer um destes faucets gratuitos:

- **Sepolia Faucet**: https://sepoliafaucet.com/
- **Alchemy Faucet**: https://sepoliafaucet.com/
- **Infura Faucet**: https://www.infura.io/faucet/sepolia
- **PoW Faucet**: https://sepolia-faucet.pk910.de/

### 2.2. Cole o endereço da sua wallet

- Cole o **Address** que você copiou no Passo 1.4
- Complete o captcha (se houver)
- Clique em "Send Me ETH" ou similar

### 2.3. Aguarde a confirmação

- Geralmente leva alguns minutos
- Você receberá entre 0.1 e 0.5 ETH de teste
- Verifique no Etherscan: https://sepolia.etherscan.io/address/SEU_ENDERECO

### 2.4. Verifique o saldo

Você pode verificar o saldo usando o cast:

```bash
cast balance SEU_ENDERECO --rpc-url https://rpc.sepolia.org
```

Substitua `SEU_ENDERECO` pelo endereço da sua wallet.

---

## Passo 3: Configurar o Arquivo .env

### 3.1. Crie o arquivo .env

```bash
cp env.example .env
```

### 3.2. Edite o arquivo .env

Abra o arquivo `.env` em um editor de texto e preencha:

```env
# Cole a chave privada gerada no Passo 1 (começa com 0x)
PRIVATE_KEY=0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890

# Use o RPC público da Sepolia
SEPOLIA_RPC_URL=https://rpc.sepolia.org

# Opcional: API Key do Etherscan para verificação (pode deixar vazio)
ETHERSCAN_API_KEY=
```

### 3.3. ⚠️ IMPORTANTE: 

- Certifique-se de que o arquivo `.env` está no `.gitignore` (já está configurado)
- Nunca compartilhe ou faça commit do arquivo `.env`
- Use apenas esta wallet para testes

---

## Passo 4: Fazer o Deploy do Token

### 4.1. Carregue as variáveis de ambiente

```bash
source .env
```

### 4.2. Execute o script de deploy

```bash
forge script script/Deploy.s.sol:Deploy \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast
```

### 4.3. Aguarde a confirmação

O Foundry irá:
- Compilar o contrato
- Enviar a transação para a Sepolia
- Aguardar a confirmação
- Mostrar o endereço do contrato deployado

### 4.4. Você verá uma saída similar a:

```
== Logs ==
  Token deployed at: 0x1234567890123456789012345678901234567890
  Name: TokeNomics Aula 1 (Grupo - Thiago - Gustavo e Leandro)
  Symbol: TKN
  Initial Supply: 1000000000000000000000000

## Setting up (1) EVMs.
==========================
Simulated On-Chain Execution
==========================
...
```

### 4.5. Anote o endereço do contrato

O endereço que aparece em "Token deployed at:" é o endereço do seu contrato na Sepolia.

---

## Passo 5: Verificar o Contrato (Opcional)

### 5.1. Acesse o Etherscan da Sepolia

https://sepolia.etherscan.io/address/ENDERECO_DO_CONTRATO

Substitua `ENDERECO_DO_CONTRATO` pelo endereço que você anotou no Passo 4.5.

### 5.2. Verificar o código-fonte (Opcional)

Se você quiser verificar o código no Etherscan, você precisará de uma API key:

1. Crie uma conta em https://etherscan.io/
2. Vá em "API-KEYs" e crie uma nova chave
3. Adicione no `.env`: `ETHERSCAN_API_KEY=sua_chave_aqui`
4. Execute o deploy novamente com a flag `--verify`:

```bash
forge script script/Deploy.s.sol:Deploy \
  --rpc-url $SEPOLIA_RPC_URL \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --verify \
  --etherscan-api-key $ETHERSCAN_API_KEY
```

---

## Passo 6: Interagir com o Token

### 6.1. Verificar informações do token

```bash
# Nome do token
cast call ENDERECO_DO_CONTRATO "name()" --rpc-url https://rpc.sepolia.org

# Símbolo do token
cast call ENDERECO_DO_CONTRATO "symbol()" --rpc-url https://rpc.sepolia.org

# Supply total
cast call ENDERECO_DO_CONTRATO "totalSupply()" --rpc-url https://rpc.sepolia.org

# Balance da sua wallet
cast call ENDERECO_DO_CONTRATO "balanceOf(address)" SEU_ENDERECO --rpc-url https://rpc.sepolia.org
```

### 6.2. Ver no Etherscan

Acesse o endereço do contrato no Etherscan para ver todas as informações e interagir via interface web.

---

## 🎉 Pronto!

Seu token ERC20 está deployado na rede Sepolia e pronto para uso!

---

## 📝 Exemplos de Contratos Deployados

Aqui estão exemplos de tokens ERC20 que foram deployados na rede Sepolia:

### Token 1: Tokenomics - Thiago
- **Nome**: Tokenomics - Thiago
- **Símbolo**: TKN
- **Endereço do Contrato**: `0xe681Ee6A213831B7bFB4B0cEfC80e4C5E1e813F9`
- **Etherscan**: https://sepolia.etherscan.io/address/0xe681Ee6A213831B7bFB4B0cEfC80e4C5E1e813F9
- **Supply Inicial**: 1.000.000 tokens

### Token 2: Tokenomics - Gustavo
- **Nome**: Tokenomics - Gustavo
- **Símbolo**: TKN
- **Endereço do Contrato**: `0x0769273bf9cc5f8D9e7F45c96aa7996b8688688b`
- **Etherscan**: https://sepolia.etherscan.io/address/0x0769273bf9cc5f8D9e7F45c96aa7996b8688688b
- **Supply Inicial**: 1.000.000 tokens

### Token 3: Tokenomics - Leandro
- **Nome**: Tokenomics - Leandro
- **Símbolo**: TKN
- **Endereço do Contrato**: `0xF613b00a8c7128Bd5c4377E68dc8fd357F348A0A`
- **Etherscan**: https://sepolia.etherscan.io/address/0xF613b00a8c7128Bd5c4377E68dc8fd357F348A0A
- **Supply Inicial**: 1.000.000 tokens

### Como Interagir com Estes Contratos

Você pode verificar informações destes tokens usando o `cast`:

```bash
# Verificar nome do token (Thiago)
cast call 0xe681Ee6A213831B7bFB4B0cEfC80e4C5E1e813F9 "name()" --rpc-url https://ethereum-sepolia-rpc.publicnode.com

# Verificar símbolo do token (Gustavo)
cast call 0x0769273bf9cc5f8D9e7F45c96aa7996b8688688b "symbol()" --rpc-url https://ethereum-sepolia-rpc.publicnode.com

# Verificar supply total (Leandro)
cast call 0xF613b00a8c7128Bd5c4377E68dc8fd357F348A0A "totalSupply()" --rpc-url https://ethereum-sepolia-rpc.publicnode.com
```

---

## ⚠️ Lembretes Importantes

- ✅ Esta é uma rede de **TESTE** - não use tokens reais
- ✅ Guarde sua chave privada em segurança
- ✅ Nunca compartilhe sua chave privada
- ✅ Use apenas esta wallet para testes
- ✅ O RPC público pode ter limitações de taxa - para uso intenso, considere usar Infura ou Alchemy

---

## 🆘 Problemas Comuns

### Erro: "insufficient funds"
- Você não tem ETH suficiente na wallet
- Obtenha mais ETH de teste no faucet

### Erro: "nonce too high"
- Aguarde alguns segundos e tente novamente
- Ou verifique se há transações pendentes

### Erro: "execution reverted"
- Verifique se o contrato compilou corretamente: `forge build`
- Verifique os logs de erro para mais detalhes

### RPC muito lento
- O RPC público pode estar sobrecarregado
- Considere criar uma conta gratuita no Infura ou Alchemy para um RPC mais rápido

