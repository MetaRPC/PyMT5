---
hide:
  - navigation
  - toc
---

# PyMT5 SDK 文件

> ℹ️ **Account ID / Session ID**: 透過 `Connect` / `ConnectEx` 連線時，MetaRPC 會自動產生終端機工作階段 GUID，並喺 `terminalInstanceGuid` 回傳。連線前唔使叫 `GetId` 或者提供 `id` 標頭。之後嘅呼叫（例如訂閱或者落單請求）會自動用呢個工作階段 ID。

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">完整嘅 Python SDK，透過 gRPC &amp; REST 實現 MetaTrader 5 交易自動化——喺任何 Python 應用程式連線、串流即時報價同埋執行交易。</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API 層</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST 協定</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">雲端終端機</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">執行環境</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">開始</div>
      <div class="hx-gcTitle">快速開始</div>
      <p class="hx-gcDesc">10 分鐘由零建立你第一個專案。連線、睇餘額、落單。</p>
      <div class="hx-gcCount">10 分鐘 · 實作</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">學習</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">初次嚟？由安裝、設定同 SDK 結構概觀開始。</p>
      <div class="hx-gcCount">安裝 · 概觀</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">架構</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">架構概觀——底層、中層同 sugar 層點樣配合。</p>
      <div class="hx-gcCount">結構 · 分層</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">生態系</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">喺多個帳戶之間鏡像策略——PyMT5 點同 PyCopier 搭配（master → followers）。</p>
      <div class="hx-gcCount">複製器 · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">參考 · 底層</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">直接嘅 gRPC / protobuf 層。對每個請求同回應有最大控制權。</p>
      <div class="hx-gcCount">原始 gRPC · 完全控制</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">參考 · 中層</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">對 MT5Account 嘅簡潔封裝，提供原生 Python 型別同便利方法。</p>
      <div class="hx-gcCount">減少 30–50% 程式碼</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">參考 · 高層</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">單行操作、基於風險嘅手數計算同智慧預設值。</p>
      <div class="hx-gcCount">單行 · 按風險</div>
    </div>
  </a>

</div>

</div>
