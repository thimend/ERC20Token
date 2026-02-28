# Cupom Desconto - Frontend

dApp React para interagir com o contrato CouponToken na rede Sepolia.

## Pré-requisitos

- Node.js 20+
- MetaMask (ou outra carteira compatível) com Sepolia configurada
- ETH de teste na Sepolia para pagar gas

## Configuração

1. Copie o arquivo de exemplo:
   ```bash
   cp .env.example .env
   ```

2. Obtenha um Project ID no [WalletConnect Cloud](https://cloud.walletconnect.com/) (gratuito) e adicione no `.env`:
   ```
   VITE_WALLETCONNECT_PROJECT_ID=seu_project_id
   ```

## Desenvolvimento

```bash
npm install
npm run dev
```

Acesse http://localhost:5173

## Build

```bash
npm run build
```

## Funcionalidades

- **Conectar carteira**: RainbowKit (MetaMask, WalletConnect, etc.)
- **Saldo**: Exibe cupons do usuário conectado
- **Resgatar**: Resgatar cupons em estabelecimento aprovado
- **Administração** (apenas owner): Mint, adicionar/remover estabelecimentos, pausar/despausar
- **Auditoria**: Histórico de resgates (eventos Redeemed)

## Contrato

- **Rede**: Sepolia
- **Endereço**: `0x210d4A58c28522D04f9780ca486f6e6f2302cFb6`
