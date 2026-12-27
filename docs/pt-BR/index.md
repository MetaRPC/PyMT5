---
hide:
  - navigation
  - toc
---

# Documentação do SDK PyMT5

> ℹ️ **Account ID / Session ID**: Ao conectar via `Connect` / `ConnectEx`, o MetaRPC gera automaticamente um GUID de sessão do terminal e o retorna em `terminalInstanceGuid`. Não é necessário chamar `GetId` nem fornecer um cabeçalho `id` antes de conectar. As chamadas seguintes (como assinaturas ou solicitações de ordens) usam esse ID de sessão automaticamente.

!!! info "Use o SDK de MT5 com a MetaRPC"

    A MetaRPC oferece APIs e infraestrutura de terminais hospedados para desenvolvedores. Você monta o cliente no Windows, macOS ou Linux; as contas da corretora e as decisões de negociação continuam suas.

    Comece pelo guia de configuração da API, teste a área de testes no navegador ou conecte um fluxo de cópia de operações.

    [Configuração da API e preços](https://mrpc.pro/start/api?lang=pt&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [Testar a área de testes da API](https://mrpc.pro/api?lang=pt&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [Ver a cópia de operações](https://mrpc.pro/start/copier?lang=pt&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Ler um resumo da conta MT5 em Python](https://mrpc.pro/sdks/python?lang=pt&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_pt&platform=mt5#request) via REST. Este exemplo separado precisa de um terminal de demonstração já conectado. Mantenha a chave de API no seu servidor.

<details>
<summary>Tutoriais e vídeos de demonstração do MT5</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_pt">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_pt">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_pt">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_pt">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_pt">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_pt">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_pt">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_pt">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_pt">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>Exemplo somente leitura em 16 idiomas</summary>
<p>
<a lang="en" dir="auto" href="https://mrpc.pro/sdks/python?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_en&amp;platform=mt5#request">English</a> ·
<a lang="es" dir="auto" href="https://mrpc.pro/sdks/python?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_es&amp;platform=mt5#request">Español</a> ·
<a lang="pt" dir="auto" href="https://mrpc.pro/sdks/python?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_pt&amp;platform=mt5#request">Português</a> ·
<a lang="fr" dir="auto" href="https://mrpc.pro/sdks/python?lang=fr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_fr&amp;platform=mt5#request">Français</a> ·
<a lang="ru" dir="auto" href="https://mrpc.pro/sdks/python?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ru&amp;platform=mt5#request">Русский</a> ·
<a lang="zh" dir="auto" href="https://mrpc.pro/sdks/python?lang=zh&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_zh&amp;platform=mt5#request">中文</a> ·
<a lang="ja" dir="auto" href="https://mrpc.pro/sdks/python?lang=ja&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ja&amp;platform=mt5#request">日本語</a> ·
<a lang="ko" dir="auto" href="https://mrpc.pro/sdks/python?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ko&amp;platform=mt5#request">한국어</a> ·
<a lang="vi" dir="auto" href="https://mrpc.pro/sdks/python?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_vi&amp;platform=mt5#request">Tiếng Việt</a> ·
<a lang="id" dir="auto" href="https://mrpc.pro/sdks/python?lang=id&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_id&amp;platform=mt5#request">Bahasa Indonesia</a> ·
<a lang="th" dir="auto" href="https://mrpc.pro/sdks/python?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_th&amp;platform=mt5#request">ไทย</a> ·
<a lang="tr" dir="auto" href="https://mrpc.pro/sdks/python?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_tr&amp;platform=mt5#request">Türkçe</a> ·
<a lang="ar" dir="auto" href="https://mrpc.pro/sdks/python?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ar&amp;platform=mt5#request">العربية</a> ·
<a lang="hi" dir="auto" href="https://mrpc.pro/sdks/python?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_hi&amp;platform=mt5#request">हिन्दी</a> ·
<a lang="bn" dir="auto" href="https://mrpc.pro/sdks/python?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_bn&amp;platform=mt5#request">বাংলা</a> ·
<a lang="ur" dir="auto" href="https://mrpc.pro/sdks/python?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ur&amp;platform=mt5#request">اردو</a>
</p>
</details>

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
