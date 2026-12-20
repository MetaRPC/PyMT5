# 板情報データを取得する

> **リクエスト:** 購読済みのシンボルの現在の板情報（order book）データを取得します。

**API 情報:**

* **Python API:** `MT5Account.market_book_get(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `MarketBookGet`（`mt5-term-api-market-info.proto` で定義）
* **このメソッドの enum:** 1 個の enum、4 個の定数（出力 1）

### RPC

* **サービス:** `mt5_term_api.MarketInfo`
* **メソッド:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **低レベルクライアント（生成済み）:** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        シンボルの現在の板情報（DOM）データを取得する。

        Returns:
            MarketBookGetData: シンボルの DOM の book エントリのリスト。
        """
```

**リクエストメッセージ:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 入力

| パラメータ           | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | シンボル名（例: "EURUSD"）                    |
| `deadline`           | `Optional[datetime]`           | 操作の期限（任意）                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | リクエストをキャンセルするための event（任意）|

---

## ⬆️ 出力

`MarketBookGetData` オブジェクトを返します。

**MarketBookGetData のフィールド:**

| フィールド             | 型                       | 説明                                 |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | order book エントリのリスト          |

**MrpcMqlBookInfo のフィールド:**

| フィールド             | 型        | 説明                                 |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | 注文タイプ（enum）                  |
| `price`                | `double`  | 価格レベル                           |
| `volume`               | `int64`   | 数量（lots）（レガシー）             |
| `volume_real`          | `double`  | 実際の数量（lots）                   |

---

## 🧱 関連する enum（proto より）

### `BookType`

`MrpcMqlBookInfo` で order book エントリのタイプを示すために使用されます。

| 定数名                  | 値    | 説明                                 |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Sell 注文                            |
| `BOOK_TYPE_BUY`         | 1     | Buy 注文                             |
| `BOOK_TYPE_SELL_MARKET` | 2     | 市場価格での Sell 注文               |
| `BOOK_TYPE_BUY_MARKET`  | 3     | 市場価格での Buy 注文                |

**使い方:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# enum の値にアクセスする
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 要点のみ

* **これは何か。** シンボルの現在の Level 2 市場データ（order book）を取得します。
* **なぜ必要か。** 板情報、bid/ask の流動性、オーダーフローを分析できます。
* **購読が必要。** 先に `market_book_add` を呼び出す必要があります。

---

## 🎯 目的

次のために使用します:

* 現在の DOM スナップショットを取得する
* bid/ask の流動性レベルを分析する
* order book の深さを監視する
* サポート/レジスタンスのゾーンを特定する
* 価格レベルごとの出来高を計算する
* 大口注文を検出する（アイスバーグ検出）
* 市場のマイクロストラクチャ分析

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**[MarketBookGet - 仕組み](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続機能があり、一時的な gRPC エラーに対する保護が組み込まれています。
* **購読が必要:** このメソッドの前に `market_book_add` を呼び出す必要があります。
* **空のデータ:** DOM データが利用できない場合は空のリストを返します。
* **ブローカーのサポート:** すべてのブローカーが DOM データを提供しているわけではありません。
* **リアルタイムのスナップショット:** リクエスト時点の現在の状態を返します。
* **volume フィールド:** `volume`（int64）ではなく `volume_real`（double）を使用してください。
* **価格レベル:** 価格順にソートされています（best bid/ask が最初）。

---

## 🔗 使用例

### 1) 現在の DOM データを取得する

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # まず、DOM を購読する
        await account.market_book_add("EURUSD")

        # DOM データを取得する
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD の板情報:")
        print(f"合計レベル: {len(dom_data.mql_book_infos)}\n")

        print(f"{'タイプ':<10} {'価格':<15} {'数量':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # 最初の 10 レベルを表示
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) bid/ask の spread を分析する

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 購読して DOM を取得する
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] {symbol} の DOM データが利用できません")
            return

        # buy と sell の注文を分ける
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[Spread 分析] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f} (Volume: {best_bid.volume_real:.2f})")
            print(f"  Best Ask: {best_ask.price:.5f} (Volume: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) 合計の流動性を計算する

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # サイドごとの合計出来高を計算する
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  合計 DOM レベル: {len(dom_data.mql_book_infos)}")
        print(f"  BUY サイドの出来高: {buy_volume:.2f} lots")
        print(f"  SELL サイドの出来高: {sell_volume:.2f} lots")
        print(f"  合計出来高: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] 強い BUY サイドの流動性")
            elif sell_percent > 60:
                print("  [SIGNAL] 強い SELL サイドの流動性")
            else:
                print("  [SIGNAL] バランスの取れた流動性")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) サポート/レジスタンスのレベルを見つける

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # 出来高上位 5 レベルを見つける
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[主要レベル] {symbol} - 出来高が最も多いレベル:\n")
        print(f"{'順位':<6} {'タイプ':<10} {'価格':<15} {'数量':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] 大きな出来高のクラスターはサポート/レジスタンスとして機能する場合があります")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) DOM の偏りを監視する

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """指定した期間 DOM の偏りを監視する"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        print(f"[MONITORING] {symbol} の DOM の偏りを {duration} 秒間監視します\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # 偏りを計算する
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # 画面をクリアする
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM の偏り ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\n偏り: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] 強い BUY 圧力")
                elif imbalance < -20:
                    print("\n[SIGNAL] 強い SELL 圧力")
                else:
                    print("\n[SIGNAL] バランスの取れた市場")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] 監視を終了しました")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) 価格帯別出来高（VAP）分析

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # 価格ビン（例: 5 pip の範囲）ごとに出来高をグループ化する
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # 価格を最も近いビンに丸める
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # 価格でソートする
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[価格帯別出来高] {symbol}（{pip_range} pip のビン）\n")
        print(f"{'価格範囲':<20} {'数量':<15} {'バー':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # 上位 15 ビンを表示
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 関連項目

* [MarketBookAdd](./market_book_add.md) - DOM 更新を購読する
* [MarketBookRelease](./market_book_release.md) - DOM の購読を解除する
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 現在の tick 価格を取得する
