# リアルタイムのシンボル tick のストリーミング

> **リクエスト:** 指定したシンボルのリアルタイム tick データを購読します。

**API 情報:**

* **Python API:** `MT5Account.on_symbol_tick(...)`(`package/MetaRpcMT5/mt5_account.py` で定義)
* **gRPC サービス:** `mt5_term_api.SubscriptionService`
* **Proto 定義:** `OnSymbolTick`(`mt5-term-api-subscriptions.proto` で定義)

### RPC

* **サービス:** `mt5_term_api.SubscriptionService`
* **メソッド:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **低レベルクライアント(生成コード):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 要点だけ

* **これは何か。** 指定したシンボルの価格 tick のリアルタイムストリーム。
* **なぜ必要か。** ライブ価格を監視し、tick ベースの戦略を実装し、市場の動きを追跡します。
* **高頻度。** 活発な取引中は毎秒多数の更新を生成する可能性があります。

---

## 🎯 目的

次の用途に使用します:

* シンボルのリアルタイムの価格変化を監視する
* tick ベースの取引戦略を実装する
* bid/ask の Spread をリアルタイムで追跡する
* ライブ価格ダッシュボードを構築する
* 価格の動きを即座に検出する
* 分析用に tick データを収集する


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        指定したシンボルのリアルタイム tick データを購読します。

        Yields:
            OnSymbolTickData: tick データレスポンスの非同期ストリーム。
        """
```

**リクエストメッセージ:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 入力

| パラメーター          | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | 購読するシンボル名(例: ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | ストリーミングをキャンセルするためのイベント(任意)|

---

## ⬆️ 出力 - 非同期ジェネレーター

`OnSymbolTickData` オブジェクトを yield する非同期ジェネレーターを返します。

**OnSymbolTickData フィールド:**

| フィールド                     | 型                        | 説明                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | tick データ(下記参照)               |
| `terminal_instance_guid_id`   | `str`                     | ターミナルインスタンス識別子          |

**MrpcSubscriptionMqlTick フィールド:**

| フィールド     | 型                            | 説明                                     |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | シンボル名                                |
| `time`        | `google.protobuf.Timestamp`   | 最後の価格更新の時刻                      |
| `time_msc`    | `int64`                       | 最後の価格更新の時刻(ミリ秒)            |
| `bid`         | `float64`| 現在の Bid 価格                          |
| `ask`         | `float64`| 現在の Ask 価格                          |
| `last`        | `float64`| 直近の約定価格(Last)                    |
| `volume`      | `uint64` | 現在の Last 価格のボリューム              |
| `volume_real` | `float64`| 現在の Last 価格のボリューム(実数)      |
| `flags`       | `uint32` | Tick フラグ(buy/sell の指標)            |


---

## 📚 チュートリアル

例を含む詳細な行ごとの説明については、以下を参照してください:
**[OnSymbolTick - 仕組み](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` ストリーミングメソッドは、一時的な gRPC エラーに対する保護を内蔵しており、`execute_stream_with_reconnect` による自動再接続を行います。
* **非同期ジェネレーター:** メソッドは非同期ジェネレーターを返します。`async for` を使ってデータを消費します。
* **複数シンボル:** 1 つのストリームで複数のシンボルを購読できます。
* **キャンセル:** `asyncio.Event` を渡し、`event.set()` を呼び出してストリームを正常に停止します。
* **高頻度:** tick ストリームは非常に高頻度になることがあります。処理が効率的であることを確認してください。
* **リソース管理:** 完了したら必ずストリームをキャンセルしてリソースを解放します。
* **エラー処理:** エラーは例外として送出されます。`try/except` で囲んでエラーを処理します。
* **UUID の扱い:** ターミナルインスタンスの UUID は、指定しない場合サーバーによって自動生成されます。 
  明示的に制御する場合(例: ストリーミングのシナリオ)は、コンストラクターに `id_=uuid4()` を渡します。

---

## 🔗 使用例

### 1) EURUSD のライブ tick を監視

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # EURUSD の tick を購読
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("tick ストリームを停止しています...")

    finally:
        await account.channel.close()

# 実行
asyncio.run(monitor_ticks())
```

### 2) キャンセル付きで複数シンボルを監視

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # キャンセルイベントを作成
    cancel_event = asyncio.Event()

    # 30 秒後に停止
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nストリームを停止しています...")

    try:
        # 自動キャンセルタスクを開始
        cancel_task = asyncio.create_task(auto_cancel())

        # 複数のシンボルを購読
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # 4 桁の通貨ペア用

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) bid-ask の Spread 統計を追跡

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 統計の保存
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # 60 秒後に停止
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # 統計を出力
        print("\n=== Spread 統計 ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  受信した tick: {len(spread_list)}")
            print(f"  平均 Spread: {avg_spread * 10000:.1f} pips")
            print(f"  最小 Spread: {min_spread * 10000:.1f} pips")
            print(f"  最大 Spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) 価格アラートシステム

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 価格アラートを設定
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # 上限しきい値を確認
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} の bid {tick.bid:.5f} "
                          f"が {alerts[symbol]['above']:.5f} を上回りました")
                    triggered.add(alert_key)

            # 下限しきい値を確認
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} の bid {tick.bid:.5f} "
                          f"が {alerts[symbol]['below']:.5f} を下回りました")
                    triggered.add(alert_key)

            # すべてのアラートが発火したら停止
            if len(triggered) == len(alerts) * 2:
                print("\nすべてのアラートが発火しました。停止しています...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) リアルタイム tick の CSV へのロガー

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    # 5 分後に停止
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # CSV ファイルを開く
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # CSV に書き込み
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"{tick_count} 件の tick を記録しました...")
                    csvfile.flush()  # ディスクにフラッシュ

        await stop_task
        print(f"\n記録した tick の合計: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) タスクによる並行 tick 監視

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """EURUSD の tick を処理する"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # 出力をスロットリング

async def process_gbpusd_ticks(account):
    """GBPUSD の tick を処理する"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # 出力をスロットリング

async def main():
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
        # 複数のストリームを並行実行
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nストリームを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 関連項目

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 現在の tick のスナップショットを取得(1 回限り)
* [OnTrade](./on_trade.md) - 取引イベントをストリーミング
* [OnPositionProfit](./on_position_profit.md) - ポジションの利益更新をストリーミング
