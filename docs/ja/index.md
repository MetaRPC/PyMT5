---
hide:
  - navigation
  - toc
---

# PyMT5 SDK ドキュメント

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` で接続すると、MetaRPC はターミナルのセッション GUID を自動生成し、`terminalInstanceGuid` で返します。接続前に `GetId` を呼び出したり `id` ヘッダーを指定したりする必要はありません。以降の呼び出し（購読や注文リクエストなど）はこのセッション ID を自動的に使用します。

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">gRPC &amp; REST による MetaTrader 5 取引自動化のための完全な Python SDK——接続し、ライブティックをストリーミングし、任意の Python アプリから取引を実行。</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API レイヤー</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST プロトコル</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">クラウド端末</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">ランタイム</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">はじめる</div>
      <div class="hx-gcTitle">クイックスタート</div>
      <p class="hx-gcDesc">最初のプロジェクトをゼロから 10 分で。接続し、残高を読み、取引を発注。</p>
      <div class="hx-gcCount">10 分 · 実践</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">学ぶ</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">初めてですか？ セットアップ、設定、SDK の構成概要から始めましょう。</p>
      <div class="hx-gcCount">セットアップ · 概要</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">アーキテクチャ</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">アーキテクチャ概要——低レベル・中レベル・sugar レイヤーがどう組み合わさるか。</p>
      <div class="hx-gcCount">構造 · レイヤー</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">エコシステム</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">戦略を複数口座にミラーリング——PyMT5 と PyCopier の連携（master → followers）。</p>
      <div class="hx-gcCount">コピア · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">リファレンス · 低レベル</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">直接的な gRPC / protobuf レイヤー。各リクエストとレスポンスを最大限に制御。</p>
      <div class="hx-gcCount">生 gRPC · 完全制御</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">リファレンス · 中レベル</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">MT5Account 上のクリーンなラッパー。ネイティブ Python 型と便利なメソッド。</p>
      <div class="hx-gcCount">コード 30–50% 削減</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">リファレンス · 高レベル</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">ワンライナー操作、リスクベースのサイジング、スマートなデフォルト。</p>
      <div class="hx-gcCount">ワンライナー · リスク計算</div>
    </div>
  </a>

</div>

</div>
