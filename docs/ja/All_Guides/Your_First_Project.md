# 10分で作る最初のプロジェクト（Python）

> **実践クイックスタート** - 小さくても完結した PyMT5 スクリプトを作成します。接続し、気配値を読み取り、リスクに応じたサイズ調整で取引し、結果を報告します。

---

## Step 0: API キーを取得する

MetaRPC のエンドポイント（`mt5.mrpc.pro:443`）に接続するには、API キーを取得してください。

1. [https://mrpc.pro/signup](https://mrpc.pro/signup) で無料登録します。
2. ダッシュボード [https://mrpc.pro/my](https://mrpc.pro/my) で API トークンを生成します。
3. トークンを手元に用意しておきます — `MRPC_API_KEY` 環境変数で渡します（あるいは、キーなしで最初に試すにはリテラル値 `TRIAL` を渡します）。

スクリプトを実行する前に、シェルで変数を設定します。

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

MT5 の **demo** 口座（login / パスワード / サーバー、例: `MetaQuotes-Demo`）も必要です — 作成方法は [MT5 初心者向けガイド](MT5_For_Beginners.md) を参照してください。

---

## Step 1: プロジェクトをセットアップする

3 層構成の SDK（`MT5Account` → `MT5Service` → `MT5Sugar`）はリポジトリに同梱されています。クローンして低レベルクライアントをインストールしてください。

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

リポジトリのルートに `main.py` を作成します。すべての呼び出しは非同期なので、スクリプト全体を `asyncio.run(...)` の内部で実行します。

---

## Step 2: 接続する

PyMT5 は自由に組み合わせられる **3 層**で構成されています — 低レベルの `MT5Account`（生の gRPC）、中レベルの `MT5Service`（型付きオブジェクト）、高レベルの `MT5Sugar`（1 行のヘルパー）です。このプロジェクトでは、他の 2 層をラップする使いやすい **Sugar** 層を使います。

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # 低レベルクライアントを構築します（session id は自動的に生成・付与されます）。
    account = MT5Account(
        user=591129415,                  # あなたの MT5 login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC ゲートウェイのアドレス
    )

    # それを Service + Sugar でラップし、各ヘルパー用のデフォルトシンボルを指定します。
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # ブローカー/クラスター名で接続します（上記の認証情報を使用）。
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("接続済み?", sugar.is_connected())
```

> シークレットをハードコードしたくない場合は、`user` / `password` を環境変数から読み取り、API キーを `MRPC_API_KEY`（手早くキーなしでテストするなら `TRIAL`）で渡してください。[はじめに → API キー](GETTING_STARTED.md) を参照してください。

---

## Step 3: マーケットを見る

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` は `.bid`、`.ask`、`.spread`（ask − bid、価格単位）と `.time` を持つ `PriceInfo` を返します。

---

## Step 4: リスクに応じたサイズ調整で取引する

ポジションのサイズ調整は SDK に任せましょう — 20 pips のストップに対して残高の 1% をリスクに取り、40 pips の目標を設定します。

```python
    # 取引のサイズを調整: 20 pips のストップに対して残高の 1% をリスクに取る。
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # ブローカーに何かを送る前の事前チェック。
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # SL/TP を pips で指定した成行 BUY。
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"オープン #{ticket}、{lots} lots")
```

`can_open_position()` は `(can_open, reason)` のタプルを返します。`buy_market_with_pips()` は **ポジションチケット**を返します。

---

## Step 5: 管理して報告する

```python
    print("オープンポジション数:", await sugar.count_open_positions())
    print("含み P/L:", await sugar.get_total_profit())

    # デモの後片付け — 開いたものをすべてクローズします。
    await sugar.close_all_positions()

    # ポジション履歴から直接得た日次サマリー。
    stats = await sugar.get_daily_stats()
    print(f"本日: {stats.deals_count} 約定、純額 {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` はクローズしたポジション数を返します。`get_daily_stats()` は `.deals_count`、`.profit`、`.volume`、`.commission`、`.swap` を持つ `DailyStats` を返します。

---

## Step 6: 実行する

```bash
python main.py
```

接続フラグ、ライブ気配値、オープンしたチケット、日次サマリーが表示されるはずです。例:

```
接続済み? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
オープン #123456789、0.5 lots
オープンポジション数: 1
含み P/L: -0.17
本日: 1 約定、純額 -0.02
```

---

## 🚀 次のステップ

おめでとうございます！ 接続 → 気配値 → 取引 → 報告という完結したループを構築できました。次は:

- ライブ価格をストリーミング → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**。
- ストラテジーループ → **[ストラテジー概要](../Strategies/Strategies.Master.Overview.md)**。
- すべてのヘルパー → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)**（62 メソッド + 7 プロパティ）。
- 完全なターミナル API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)**（43 メソッド）。
