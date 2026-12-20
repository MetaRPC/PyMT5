# ポジションと待機注文のチケットのストリーミング

> **リクエスト:** ポジションと待機注文のチケット ID の定期的な更新を購読します。

**API 情報:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)`(`package/MetaRpcMT5/mt5_account.py` で定義)
* **gRPC サービス:** `mt5_term_api.SubscriptionService`
* **Proto 定義:** `OnPositionsAndPendingOrdersTickets`(`mt5-term-api-subscriptions.proto` で定義)

### RPC

* **サービス:** `mt5_term_api.SubscriptionService`
* **メソッド:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **低レベルクライアント(生成コード):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 要点だけ

* **これは何か。** オープンポジションと待機注文のチケット ID の定期的なストリーム。
* **なぜ必要か。** ポジション/注文の軽量な監視。完全なデータなしで変化を検出します。
* **定期的な更新。** 指定した間隔(例: 1000ms ごと)でスナップショットが送信されます。

---

## 🎯 目的

次の用途に使用します:

* ポジションと注文の件数の変化を監視する
* 新しいポジションがオープンしたとき(新しいチケットが現れたとき)を検出する
* ポジションがクローズしたとき(チケットが消えたとき)を検出する
* チケット ID だけが必要な場合の `on_trade` の軽量な代替手段
* 完全なポジションデータを取得せずにチケットのライフサイクルを追跡する
* 効率的な変化検出システムを構築する


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        ポジションと待機注文のチケット ID の更新を購読します。

        Yields:
            OnPositionsAndPendingOrdersTicketsData: チケットのスナップショット。
        """
```

**リクエストメッセージ:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 入力

| パラメーター          | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | ポーリング間隔(ミリ秒)                       |
| `cancellation_event` | `Optional[asyncio.Event]`      | ストリーミングをキャンセルするためのイベント(任意)|

---

## ⬆️ 出力 - 非同期ジェネレーター

`OnPositionsAndPendingOrdersTicketsData` オブジェクトを yield する非同期ジェネレーターを返します。

**OnPositionsAndPendingOrdersTicketsData フィールド:**

| フィールド                     | 型                            | 説明                                 |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | オープンポジションのチケット ID のリスト |
| `pending_order_tickets`       | `repeated uint64`             | 待機注文のチケット ID のリスト        |
| `server_time`                 | `google.protobuf.Timestamp`   | サーバーのタイムスタンプ              |
| `terminal_instance_guid_id`   | `str`                         | ターミナルインスタンス識別子          |


---

## 📚 チュートリアル

例を含む詳細な行ごとの説明については、以下を参照してください:
**[OnPositionsAndPendingOrdersTickets - 仕組み](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` ストリーミングメソッドは、一時的な gRPC エラーに対する保護を内蔵しており、`execute_stream_with_reconnect` による自動再接続を行います。
* **非同期ジェネレーター:** メソッドは非同期ジェネレーターを返します。`async for` を使ってデータを消費します。
* **定期的なスナップショット:** 各更新は完全なスナップショットです(増分変化ではありません)。
* **軽量:** チケット ID のみを返します。完全なポジション/注文データが不要な場合に使用します。
* **変化検出:** 更新間でチケットリストを比較して、新規/クローズしたポジションを検出します。
* **ポーリング間隔:** ニーズに応じて間隔を選びます。短いほど更新頻度が高くなります。
* **リソース効率:** `on_trade` や `on_position_profit` よりはるかに軽量です。

---

## 🔗 使用例

### 1) チケットの変化を監視

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

    prev_positions = set()
    prev_orders = set()

    try:
        # 1 秒ごとにポーリング
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # 新しいポジションを検出
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] ポジション: {new_positions}")

            # クローズしたポジションを検出
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] ポジション: {closed_positions}")

            # 新しい待機注文を検出
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] 注文: {new_orders}")

            # 削除された待機注文を検出
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] 注文: {removed_orders}")

            # 現在の状態を表示
            print(f"[STATUS] ポジション: {len(current_positions)}, "
                  f"注文: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("モニターを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) ポジション件数の変化でアラート

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # 変化でアラート
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} 件のポジションがオープンしました")
                print(f"   合計ポジション: {current_count}")
                print(f"   チケット: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} 件のポジションがクローズしました")
                print(f"   残りのポジション: {current_count}")
                print(f"   チケット: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nアラートを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) ポジション/注文の統計を追跡

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # 最大件数を更新
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # オープン/クローズをカウント
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # 統計を出力
        print("\n" + "=" * 60)
        print("チケット統計レポート")
        print("=" * 60)
        print(f"期間:          {duration_seconds} 秒")
        print(f"受信した更新:  {stats['updates']}")
        print(f"最大ポジション:     {stats['max_positions']}")
        print(f"最大注文:        {stats['max_orders']}")
        print(f"合計オープン:      {stats['total_opened']}")
        print(f"合計クローズ:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5 分間追跡
asyncio.run(track_ticket_statistics(300))
```

### 4) ポジション件数リミッター

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] ポジション上限に達しました!")
                print(f"   現在のポジション: {position_count}/{max_positions}")
                print(f"   チケット: {list(update.position_tickets)}")
                print(f"   [BLOCK] 新しいポジションはブロックされるべきです\n")
            else:
                available = max_positions - position_count
                print(f"[OK] ポジション: {position_count}/{max_positions} "
                      f"({available} スロット利用可能)")

    except KeyboardInterrupt:
        print("\nリミッターを停止しています...")

    finally:
        await account.channel.close()

# 5 件以上のポジションがオープンしているときにアラート
asyncio.run(position_count_limiter(5))
```

### 5) チケット変化のファイルへのロガー

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # 新しいポジションを記録
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] ポジションをオープン: {ticket}")

                # クローズしたポジションを記録
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] ポジションをクローズ: {ticket}")

                # 新しい注文を記録
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 注文を作成: {ticket}")

                # 削除された注文を記録
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 注文を削除: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nロガーを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) 軽量ポジションモニターダッシュボード

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # 画面をクリア
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"ポジションモニターダッシュボード")
            print("=" * 70)
            print(f"稼働時間:     {runtime}")
            print(f"サーバー時刻: {server_time}")
            print(f"最終更新: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nオープンポジション: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. チケット #{ticket}")
            else:
                print("  (なし)")

            print(f"\n待機注文: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. チケット #{ticket}")
            else:
                print("  (なし)")

            print("\n" + "=" * 70)
            print("Ctrl+C で停止")

    except KeyboardInterrupt:
        print("\n\nダッシュボードを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 関連項目

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - チケットのスナップショットを取得(1 回限り)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ポジションの完全なデータを取得(1 回限り)
* [OnTrade](./on_trade.md) - 詳細な取引イベントをストリーミング
* [OnPositionProfit](./on_position_profit.md) - ポジションの利益更新をストリーミング
