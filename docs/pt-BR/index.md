---
hide:
  - navigation
  - toc
---

# Documentação do SDK PyMT5

> ℹ️ **Account ID / Session ID**: Ao conectar via `Connect` / `ConnectEx`, o MetaRPC gera automaticamente um GUID de sessão do terminal e o retorna em `terminalInstanceGuid`. Não é necessário chamar `GetId` nem fornecer um cabeçalho `id` antes de conectar. As chamadas seguintes (como assinaturas ou solicitações de ordens) usam esse ID de sessão automaticamente.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">SDK Python completo para automação de trading no MetaTrader 5 via gRPC &amp; REST — conecte-se, transmita ticks ao vivo e execute ordens a partir de qualquer aplicação Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">camadas de API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ protocolo REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">terminal na nuvem</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Começar</div>
      <div class="hx-gcTitle">Início rápido</div>
      <p class="hx-gcDesc">Seu primeiro projeto do zero em 10 minutos. Conecte-se, leia o saldo, abra uma ordem.</p>
      <div class="hx-gcCount">10 min · prático</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Aprender</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Novo por aqui? Comece com instalação, configuração e uma visão geral de como o SDK é organizado.</p>
      <div class="hx-gcCount">instalação · visão geral</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Arquitetura</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Visão geral da arquitetura — como as camadas baixo, intermediário e sugar se encaixam.</p>
      <div class="hx-gcCount">estrutura · camadas</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ecossistema</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Espelhe uma estratégia entre contas — como o PyMT5 se integra ao PyCopier (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referência · Baixo nível</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Camada gRPC / protobuf direta. Controle máximo sobre cada requisição e resposta.</p>
      <div class="hx-gcCount">gRPC puro · controle total</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referência · Nível intermediário</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Wrapper limpo sobre MT5Account com tipos Python nativos e métodos práticos.</p>
      <div class="hx-gcCount">30–50% menos código</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referência · Alto nível</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Operações em uma linha, dimensionamento por risco e padrões inteligentes.</p>
      <div class="hx-gcCount">uma linha · por risco</div>
    </div>
  </a>

</div>

</div>
