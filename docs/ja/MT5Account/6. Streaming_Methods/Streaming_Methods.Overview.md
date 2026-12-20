# MT5Account - ストリーミングメソッド - 概要

> リアルタイムストリーム: ティック、取引、利益更新、トランザクションログ。リアルタイム購読に適した API を選ぶには、このページを利用してください。

## 📁 ここにあるもの

### リアルタイム価格更新

* **[on_symbol_tick](./on_symbol_tick.md)** - シンボルのリアルタイム tick ストリーム。

### 取引イベント

* **[on_trade](./on_trade.md)** - ポジション/注文の変化(オープン、クローズ、変更)。
* **[on_trade_transaction](./on_trade_transaction.md)** - 詳細なトランザクションログ(完全な監査証跡)。

### ポジション監視

* **[on_position_profit](./on_position_profit.md)** - 定期的な損益更新。
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - 定期的なチケットリスト(軽量)。

---

## 📚 ステップバイステップのチュートリアル

**注意:** ストリーミングメソッドは非同期ジェネレーターベースの API です。asyncio パターンやイベント処理の詳細な例については、各メソッドのページを参照してください。

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - 詳細な tick ストリーミングの例
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - 取引イベント監視のパターン
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - トランザクションログ記録の例
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - 損益監視のパターン
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - チケット追跡の例

---

## 🧭 平易な言葉で

* **on_symbol_tick** -> シンボルの **ライブ価格をストリーミング**(bid、ask、volume の更新)。
* **on_trade** -> **取引イベントを監視**(ポジションのオープン/クローズ/変更)。
* **on_trade_transaction** -> すべての取引操作の **詳細な監査ログ**。
* **on_position_profit** -> オープンポジションの **定期的な損益更新**。
* **on_positions_and_pending_orders_tickets** -> **定期的なチケットリスト**(軽量な監視)。

> 目安: **ライブ価格** が必要 -> `on_symbol_tick`、**取引通知** が必要 -> `on_trade`、**詳細な監査** が必要 -> `on_trade_transaction`、**損益の監視** が必要 -> `on_position_profit`。

---

## クイック選択

| 必要なもの...                                     | 使用するメソッド                              | 戻り値(非同期ストリーム)            | 主な入力                            |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| リアルタイムの価格 tick                           | `on_symbol_tick`                            | OnSymbolTickData                   | シンボル名のリスト                   |
| 取引イベント通知                                  | `on_trade`                                  | OnTradeData                        | *(なし)*                            |
| 詳細なトランザクション監査ログ                    | `on_trade_transaction`                      | OnTradeTransactionData             | *(なし)*                            |
| リアルタイムの損益更新                            | `on_position_profit`                        | OnPositionProfitData               | 間隔(ミリ秒)、ignore_empty フラグ |
| リアルタイムのチケットリスト変更                  | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | 間隔(ミリ秒)                   |

---

## ℹ️ 関連情報と注意点

* **ストリーミング = 非同期ジェネレーター** - メソッドは非同期ジェネレーターを返します。`async for` を使ってデータを消費します。
* **キャンセル** - `asyncio.Event` を使い、`event.set()` を呼び出してストリームを正常に停止します。
* **非同期ジェネレーター(`await` ではない)** - ストリーミングメソッドは非同期ジェネレーターを返し、`async for` で消費します。単純な `await` では呼び出しません。
* **on_symbol_tick** - 高頻度で、毎秒多数の更新を生成する可能性があります。
* **on_trade** - すべての取引イベント(オープン、クローズ、変更、削除)で発火します。
* **on_trade_transaction** - 最も詳細で、すべてのトランザクションのタイプと状態を含みます。
* **on_position_profit** - 指定した間隔(例: 500ms ごと)での定期的な更新。
* **リソース管理** - 完了したら必ずストリームをキャンセルして接続を閉じ、リソースを解放します。
* **エラー処理** - エラーは例外として送出されます。`try/except` で囲んでエラーを処理します。
* **自動再接続** - すべてのストリームは `execute_stream_with_reconnect` による再接続機能を内蔵しています。

---

## 🟢 最小限のスニペット

```python
import asyncio
from MetaRpcMT5 import MT5Account

# EURUSD のライブ tick をストリーミング
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("停止しています...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# 取引イベントを監視
async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            if event.new_positions:
                print(f"新しいポジション: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"クローズしたポジション: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# ポジションの損益を監視
async def monitor_pnl():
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# ポジションのチケットを監視
async def monitor_tickets():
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"オープンポジション: {len(update.position_tickets)}")
            print(f"待機注文: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# 詳細なトランザクションログ
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"トランザクション: 注文 #{tx.order_ticket}, "
                  f"約定 #{tx.deal_ticket}, 状態: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# キャンセル付きの複数ストリーム
async def multiple_streams():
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

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] イベントを受信")

    try:
        # 複数のストリームを並行実行
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # 30秒後にすべて停止
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# 正常なシャットダウンのためのキャンセルイベントの使用
async def stream_with_cancellation():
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

    async def handle_keyboard_interrupt():
        """Ctrl+C を待ってキャンセルをトリガーする"""
        try:
            await asyncio.Event().wait()  # 永遠に待機
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # キーボード割り込み処理用のタスクを作成
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # キャンセルをサポートするストリーム
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nストリームを正常に停止しています...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 関連項目

* **口座情報:** [account_summary](../1.%20Account_Information/account_summary.md) - 現在の口座状態を取得
* **ポジション:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - 現在のポジションのスナップショットを取得
* **シンボル情報:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 現在の価格のスナップショットを取得
