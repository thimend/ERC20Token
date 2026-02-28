import { useState } from "react";

export function JourneyPanel() {
  const [open, setOpen] = useState(false);

  return (
    <div className="card journey-panel">
      <button
        type="button"
        className="journey-toggle"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        {open ? "Ocultar" : "Como funciona?"}
      </button>
      {open && (
        <div className="journey-content">
          <p className="journey-intro">
            Passo a passo para cada papel no sistema. Owner e Emissor são a mesma pessoa no contrato.
          </p>

          <div className="journey-block">
            <h4>Owner / Emissor</h4>
            <p>Quem fez o deploy do contrato. É quem emite os cupons e gerencia os parceiros.</p>
            <ol>
              <li><strong>Conectar carteira owner</strong> — use a carteira que fez o deploy.</li>
              <li><strong>Adicionar estabelecimentos</strong> — no Painel Admin, informe o endereço da carteira de cada cafeteria ou loja parceira.</li>
              <li><strong>Mintar cupons</strong> — crie cupons e envie para os endereços dos titulares.</li>
              <li><strong>Distribuir</strong> — os titulares recebem os cupons e podem resgatar.</li>
              <li><strong>Pausar/despausar</strong> — em caso de emergência, pause o contrato.</li>
            </ol>
          </div>

          <div className="journey-block">
            <h4>Usuário (Titular)</h4>
            <p>Quem recebe cupons e os resgata nos estabelecimentos.</p>
            <ol>
              <li><strong>Conectar carteira</strong> — MetaMask ou outra carteira compatível.</li>
              <li><strong>Ver saldo</strong> — confira quantos cupons você tem.</li>
              <li><strong>Escolher estabelecimento</strong> — selecione onde vai resgatar.</li>
              <li><strong>Resgatar</strong> — informe a quantidade e confirme. Os tokens são queimados.</li>
              <li><strong>Registro</strong> — o resgate fica gravado na blockchain.</li>
            </ol>
          </div>

          <div className="journey-block">
            <h4>Estabelecimento</h4>
            <p>Cafeterias e lojas parceiras. Não precisam conectar ao dApp.</p>
            <ol>
              <li><strong>Cadastro</strong> — o owner adiciona o endereço no Painel Admin.</li>
              <li><strong>Resgate</strong> — o titular escolhe esse endereço ao resgatar.</li>
              <li><strong>Auditoria</strong> — consulte o AuditLog para conferir os cupons usados.</li>
            </ol>
          </div>

          <div className="journey-diagram">
            <h4>Fluxo geral</h4>
            <pre>
{`Owner → Adiciona estabelecimentos → Titular escolhe ao resgatar
Owner → Mint para titulares → Titular vê saldo e resgata
Resgate → Tokens queimados → Registro on-chain`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
