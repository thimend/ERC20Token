import { WalletConnectButton } from "./ConnectButton";

export function LandingPage() {
  return (
    <div className="landing">
      <div className="landing-bg">
        <div className="landing-grid" />
        <div className="landing-glow" />
      </div>

      <header className="landing-header">
        <div className="landing-logo">
          <span className="landing-logo-icon">C</span>
          <h1>Cupom Desconto</h1>
          <p className="landing-tagline">Token de cupom resgatável em cafeterias e lojas universitárias</p>
        </div>
        <div className="landing-connect">
          <WalletConnectButton />
        </div>
      </header>

      <main className="landing-content">
        <section className="landing-section">
          <h2>O que é este projeto?</h2>
          <p>
            Um <strong>token ERC-20 na blockchain Sepolia</strong> que funciona como cupom de desconto.
            Cada token representa 1 cupom inteiro. Os cupons podem ser resgatados em estabelecimentos
            parceiros (cafeterias, lojas universitárias) e são <strong>queimados</strong> no momento
            do resgate, com registro on-chain para auditoria.
          </p>
        </section>

        <section className="landing-section">
          <h2>Objetivo</h2>
          <p>
            Permitir que instituições (universidades, empresas) distribuam cupons de desconto de forma
            descentralizada e auditável. O titular resgata o cupom no estabelecimento; o contrato
            registra quem resgatou, onde e quanto — tudo na blockchain, sem banco de dados.
          </p>
        </section>

        <section className="landing-section">
          <h2>Quem conecta e o que faz?</h2>
          <div className="landing-roles">
            <div className="landing-role">
              <div className="landing-role-badge">1</div>
              <h3>Owner e Emissor (mesma pessoa)</h3>
              <p>
                É quem fez o deploy do contrato. Owner e Emissor são o mesmo papel: pode <strong>mintar</strong> cupons,
                <strong> adicionar/remover</strong> estabelecimentos parceiros e <strong>pausar</strong> o
                contrato em caso de emergência.
              </p>
            </div>
            <div className="landing-role">
              <div className="landing-role-badge">2</div>
              <h3>Titular (Usuário)</h3>
              <p>
                Recebe cupons do owner. Conecta a carteira para ver o saldo e <strong>resgatar</strong> cupons
                em estabelecimentos aprovados. Ao resgatar, os tokens são queimados e o resgate fica registrado.
              </p>
            </div>
            <div className="landing-role">
              <div className="landing-role-badge">3</div>
              <h3>Estabelecimento</h3>
              <p>
                Cafeterias e lojas são cadastradas pelo owner. O titular escolhe o estabelecimento ao resgatar.
                O endereço do estabelecimento fica registrado em cada resgate para auditoria.
              </p>
            </div>
          </div>
        </section>

        <section className="landing-section landing-journey">
          <h2>Jornada do Usuário</h2>
          <p className="landing-journey-intro">
            Passo a passo para cada papel no sistema. Owner e Emissor são a mesma pessoa no contrato.
          </p>

          <div className="landing-journey-block">
            <h3>Owner / Emissor</h3>
            <p>Quem fez o deploy do contrato. É quem emite os cupons e gerencia os parceiros.</p>
            <ol className="landing-journey-steps">
              <li><strong>Conectar carteira owner</strong> — use a carteira que fez o deploy.</li>
              <li><strong>Adicionar estabelecimentos</strong> — no Painel Admin, informe o endereço da carteira de cada cafeteria ou loja parceira.</li>
              <li><strong>Mintar cupons</strong> — crie cupons e envie para os endereços dos titulares (alunos, colaboradores).</li>
              <li><strong>Distribuir</strong> — os titulares recebem os cupons na carteira e podem resgatar.</li>
              <li><strong>Pausar/despausar</strong> — em caso de emergência, pause o contrato para bloquear resgates.</li>
            </ol>
          </div>

          <div className="landing-journey-block">
            <h3>Usuário (Titular)</h3>
            <p>Quem recebe cupons e os resgata nos estabelecimentos.</p>
            <ol className="landing-journey-steps">
              <li><strong>Conectar carteira</strong> — MetaMask ou outra carteira compatível.</li>
              <li><strong>Ver saldo</strong> — confira quantos cupons você tem.</li>
              <li><strong>Escolher estabelecimento</strong> — selecione a cafeteria ou loja onde vai resgatar.</li>
              <li><strong>Resgatar</strong> — informe a quantidade e confirme a transação. Os tokens são queimados.</li>
              <li><strong>Registro</strong> — o resgate fica gravado na blockchain para auditoria.</li>
            </ol>
          </div>

          <div className="landing-journey-block">
            <h3>Estabelecimento</h3>
            <p>Cafeterias e lojas parceiras. Não precisam conectar ao dApp para aceitar cupons.</p>
            <ol className="landing-journey-steps">
              <li><strong>Cadastro</strong> — o owner adiciona o endereço da carteira do estabelecimento no Painel Admin.</li>
              <li><strong>Resgate</strong> — o titular escolhe esse endereço ao resgatar. O contrato registra quem resgatou, onde e quanto.</li>
              <li><strong>Auditoria</strong> — o estabelecimento pode consultar o histórico de resgates (AuditLog) se quiser conferir os cupons usados.</li>
            </ol>
          </div>

          <div className="landing-journey-diagram">
            <h4>Fluxo geral</h4>
            <pre className="landing-mermaid">
{`Owner → Adiciona estabelecimentos → Titular escolhe ao resgatar
Owner → Mint para titulares → Titular vê saldo e resgata
Resgate → Tokens queimados → Registro on-chain`}
            </pre>
          </div>
        </section>

        <section className="landing-section">
          <h2>Como começar?</h2>
          <ol className="landing-steps">
            <li>
              <strong>Conecte sua carteira</strong> no botão acima (MetaMask, WalletConnect ou outra).
            </li>
            <li>
              <strong>Use a rede Sepolia</strong> — adicione a rede de teste no MetaMask se ainda não tiver.
            </li>
            <li>
              Se você é o <strong>owner</strong>: adicione estabelecimentos e faça mint de cupons para distribuir.
            </li>
            <li>
              Se você é <strong>titular</strong>: receba cupons e resgate em um estabelecimento aprovado.
            </li>
          </ol>
          <div className="landing-troubleshoot">
            <strong>Problema ao conectar MetaMask?</strong> Se você tem Phantom ou outras carteiras instaladas,
            elas podem conflitar. Tente: (1) abrir o MetaMask manualmente e conectar pelo ícone da raposa, ou
            (2) desabilitar temporariamente outras extensões de carteira.
          </div>
        </section>

        <section className="landing-section landing-cta">
          <p>Conecte sua carteira para acessar o dApp</p>
          <WalletConnectButton />
        </section>
      </main>
    </div>
  );
}
