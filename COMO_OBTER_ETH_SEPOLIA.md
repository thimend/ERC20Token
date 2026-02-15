# Como Obter ETH de Teste na Sepolia

Este guia mostra várias formas de obter ETH de teste (Sepolia ETH) para fazer o deploy do seu token.

## 📋 Pré-requisitos

- Ter um endereço de wallet (gerado com `cast wallet new` ou MetaMask)
- O endereço da sua wallet (começa com `0x`)

---

## ⚠️ IMPORTANTE: Alguns Faucets Exigem ETH na Mainnet

**Atenção**: Alguns faucets (como o Sepolia Faucet oficial) exigem que você tenha **pelo menos 0.001 ETH na Ethereum Mainnet** para prevenir abuso.

**Mensagem que você pode ver**:
> "Insufficient balance! You need at least 0.001 ETH on Ethereum Mainnet."

**O que isso significa?**
- Você precisa ter ETH real na Mainnet para receber ETH de teste
- Isso é uma medida de segurança para evitar spam

**Soluções se você não tem ETH na Mainnet**:
1. ✅ Use o **PoW Faucet** (https://sepolia-faucet.pk910.de/) - **NÃO exige ETH na Mainnet**
2. ✅ Use o **Alchemy Faucet com login** - Geralmente não exige
3. ✅ Peça para um amigo que tem ETH na Mainnet fazer a requisição para você
4. ✅ Use outros faucets que não têm essa restrição (veja lista abaixo)

---

## 🚰 Métodos para Obter ETH de Teste

### Método 1: Sepolia Faucet (Mais Popular)

**URL**: https://sepoliafaucet.com/

**⚠️ REQUISITO**: Este faucet **EXIGE** que você tenha pelo menos **0.001 ETH na Ethereum Mainnet**

**Passos**:
1. Acesse o site
2. Cole o endereço da sua wallet no campo
3. Complete o captcha (Cloudflare)
4. Se aparecer "Insufficient balance", você precisa ter ETH na Mainnet
5. Clique em "Send 0.1 ETH"
6. Aguarde alguns minutos
7. Você receberá **0.1 ETH de teste**

**Limitações**: 
- ⚠️ **EXIGE 0.001 ETH na Mainnet**
- Pode ter limite de 1 requisição por dia por endereço
- Pode exigir login com GitHub/Alchemy

---

### Método 2: Alchemy Sepolia Faucet

**URL**: https://sepoliafaucet.com/ (mesmo site, mas gerido pela Alchemy)

**Passos**:
1. Acesse o site
2. Faça login com sua conta Alchemy (ou crie uma gratuita)
3. Cole o endereço da sua wallet
4. Complete o captcha
5. Clique em "Send Me ETH"
6. Aguarde a confirmação

**Vantagens**:
- Mais confiável
- Geralmente processa mais rápido
- Pode permitir múltiplas requisições

---

### Método 3: Infura Sepolia Faucet

**URL**: https://www.infura.io/faucet/sepolia

**Passos**:
1. Acesse o site
2. Faça login com sua conta Infura (ou crie uma gratuita)
3. Cole o endereço da sua wallet
4. Complete o captcha
5. Clique em "Send Me ETH"
6. Aguarde a confirmação

**Vantagens**:
- Confiável
- Integrado com a plataforma Infura

---

### Método 4: PoW Faucet (Proof of Work) ⭐ RECOMENDADO se não tem ETH na Mainnet

**URL**: https://sepolia-faucet.pk910.de/

**✅ VANTAGEM**: **NÃO EXIGE ETH na Mainnet!**

**Passos**:
1. Acesse o site
2. Cole o endereço da sua wallet
3. Complete um pequeno desafio de mineração (Proof of Work)
4. Aguarde o processamento
5. Você receberá ETH de teste

**Vantagens**:
- ✅ **NÃO precisa de ETH na Mainnet**
- Não precisa de login
- Sem limite de requisições (mas tem cooldown)
- Funciona bem quando outros faucets estão sobrecarregados

**Desvantagens**:
- Pode demorar alguns minutos para processar

---

### Método 5: Chainlink Faucet

**URL**: https://faucets.chain.link/sepolia

**Passos**:
1. Acesse o site
2. Faça login com sua conta (ou crie uma gratuita)
3. Cole o endereço da sua wallet
4. Complete o captcha
5. Clique em "Send request"
6. Aguarde a confirmação

**Vantagens**:
- Confiável
- Geralmente processa rápido

---

## ✅ Verificar se Recebeu o ETH

### Opção 1: Usando Cast (Foundry)

```bash
cast balance SEU_ENDERECO --rpc-url https://rpc.sepolia.org
```

Substitua `SEU_ENDERECO` pelo endereço da sua wallet.

**Exemplo de saída**:
```
500000000000000000 wei
```

Isso significa 0.5 ETH (500000000000000000 wei = 0.5 * 10^18 wei)

### Opção 2: Usando Etherscan

Acesse: https://sepolia.etherscan.io/address/SEU_ENDERECO

Substitua `SEU_ENDERECO` pelo endereço da sua wallet.

Você verá o saldo em ETH no topo da página.

---

## 💡 Dicas Importantes

### Quanto ETH você precisa?

Para fazer o deploy de um contrato ERC20 simples na Sepolia, você precisa de aproximadamente:
- **0.001 - 0.01 ETH** para o deploy
- **0.0001 - 0.001 ETH** para cada transação adicional

A maioria dos faucets dá **0.1 a 0.5 ETH**, que é mais que suficiente!

### Se não receber o ETH imediatamente:

1. **Aguarde 5-10 minutos** - As transações podem demorar
2. **Verifique o endereço** - Certifique-se de que colou o endereço correto
3. **Tente outro faucet** - Se um não funcionar, tente outro
4. **Verifique no Etherscan** - Veja se há transações pendentes

### Se precisar de mais ETH:

- Alguns faucets permitem múltiplas requisições (com cooldown)
- Você pode pedir para amigos que já têm ETH de teste
- Use o PoW Faucet que não tem limite rígido

---

## 🆘 Problemas Comuns

### "Address already used" ou "You already received ETH"

- Alguns faucets têm limite de 1 requisição por endereço
- **Solução**: Use outro faucet ou crie uma nova wallet

### "Invalid address"

- Verifique se o endereço começa com `0x` e tem 42 caracteres
- **Solução**: Copie o endereço novamente da sua wallet

### "Rate limit exceeded"

- Você fez muitas requisições muito rápido
- **Solução**: Aguarde algumas horas e tente novamente

### O ETH não aparece na wallet

- Verifique se está olhando na rede Sepolia (não Mainnet!)
- **Solução**: 
  - No MetaMask, certifique-se de que está na rede "Sepolia Test Network"
  - No Etherscan, use https://sepolia.etherscan.io (não etherscan.io)

---

## 📝 Checklist Rápido

Antes de solicitar ETH:

- [ ] Tenho o endereço da minha wallet (começa com `0x`)
- [ ] Estou usando uma wallet de TESTE (não minha wallet principal)
- [ ] Entendo que este é ETH de TESTE (não tem valor real)
- [ ] Vou verificar o saldo após alguns minutos

---

## 🎯 Recomendação

Para começar rapidamente, use esta ordem:

### Se você NÃO tem ETH na Mainnet:
1. **Primeiro**: Use o **PoW Faucet** (https://sepolia-faucet.pk910.de/) ⭐
2. **Alternativa**: Tente o **Alchemy Faucet com login** (geralmente não exige)
3. **Se precisar de mais**: Peça para um amigo ou use outros faucets

### Se você TEM ETH na Mainnet:
1. **Primeiro**: Tente o **Sepolia Faucet** (https://sepoliafaucet.com/)
2. **Se não funcionar**: Use o **PoW Faucet** (https://sepolia-faucet.pk910.de/)
3. **Se precisar de mais**: Use o **Alchemy Faucet** (com login)

---

## 🔗 Links Úteis

- **Etherscan Sepolia**: https://sepolia.etherscan.io
- **Sepolia Faucet**: https://sepoliafaucet.com/
- **PoW Faucet**: https://sepolia-faucet.pk910.de/
- **Infura Faucet**: https://www.infura.io/faucet/sepolia
- **Chainlink Faucet**: https://faucets.chain.link/sepolia

---

## ✅ Próximo Passo

Depois de obter o ETH, você pode fazer o deploy do token seguindo o guia em `PASSO_A_PASSO_DEPLOY.md`!

