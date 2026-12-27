---
hide:
  - navigation
  - toc
---

# PyMT5 SDK 文件

> ℹ️ **Account ID / Session ID**: 透過 `Connect` / `ConnectEx` 連線時，MetaRPC 會自動產生終端機工作階段 GUID，並喺 `terminalInstanceGuid` 回傳。連線前唔使叫 `GetId` 或者提供 `id` 標頭。之後嘅呼叫（例如訂閱或者落單請求）會自動用呢個工作階段 ID。

!!! info "將 MT5 SDK 配合 MetaRPC 使用"

    MetaRPC 為開發者提供 API 同託管終端基建。客戶端喺 Windows、macOS 或 Linux 上建立；經紀商帳戶同交易決定仍然由你掌控。

    由 API 設定指南開始，試下瀏覽器入面嘅演練場，或者接入交易複製流程。

    [API 設定同價錢](https://mrpc.pro/start/api?lang=zh&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [試用 API 演練場](https://mrpc.pro/api?lang=zh&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [了解交易複製](https://mrpc.pro/start/copier?lang=zh&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[用 Python 讀取 MT5 帳戶摘要](https://mrpc.pro/sdks/python?lang=zh&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_zh&platform=mt5#request) 透過 REST。呢個獨立例子需要一個已連線嘅模擬終端。請將 API 金鑰留喺你自己嘅伺服器。

<details>
<summary>16 種語言嘅唯讀例子</summary>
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
