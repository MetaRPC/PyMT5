# リアルタイムのポジション損益のストリーミング

> **リクエスト:** オープンポジションのリアルタイム損益更新を購読します。

**API 情報:**

* **Python API:** `MT5Account.on_position_profit(...)`(`package/MetaRpcMT5/mt5_account.py` で定義)
* **gRPC サービス:** `mt5_term_api.SubscriptionService`
* **Proto 定義:** `OnPositionProfit`(`mt5-term-api-subscriptions.proto` で定義)

### RPC

* **サービス:** `mt5_term_api.SubscriptionService`
* **メソッド:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **低レベルクライアント(生成コード):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 要点だけ

* **これは何か。** ポジション損益更新の定期的なストリーム。
* **なぜ必要か。** P&L を監視し、ストップロスのロジックを実装し、口座パフォーマンスを追跡します。
* **定期的な更新。** 指定した間隔(例: 500ms ごと)で更新が送信されます。

---

## 🎯 目的

次の用途に使用します:

* オープンポジションのリアルタイム損益を監視する
* 動的なストップロスとテイクプロフィットのロジックを実装する
* 口座パフォーマンスをリアルタイムで追跡する
* 損益アラートを設定する
* リアルタイムの P&L ダッシュボードを構築する
* ポジションの変化を即座に検出する

---

## 📚 チュートリアル

例を含む詳細な行ごとの説明については、以下を参照してください:
**[OnPositionProfit - 仕組み](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        オープンポジションのリアルタイム利益更新を購読します。

        Yields:
            OnPositionProfitData: 利益更新データ。
        """
```

**リクエストメッセージ:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 入力

| パラメーター          | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | サーバーをポーリングする間隔(ミリ秒)         |
| `ignore_empty`       | `bool`                         | 変更のないフレームをスキップ(デフォルト: True)|
| `cancellation_event` | `Optional[asyncio.Event]`      | ストリーミングをキャンセルするためのイベント(任意)|

---

## ⬆️ 出力 - 非同期ジェネレーター

`OnPositionProfitData` オブジェクトを yield する非同期ジェネレーターを返します。

**OnPositionProfitData フィールド:**

| フィールド                     | 型                                     | 説明                                 |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | 更新タイプ                           |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| 新しくオープンしたポジション          |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| 利益が変化したポジション              |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| クローズしたポジション                |
| `account_info`                | `OnEventAccountInfo`                   | 現在の口座情報                        |
| `terminal_instance_guid_id`   | `str`                                  | ターミナルインスタンス識別子          |

**OnPositionProfitPositionInfo フィールド:**

| フィールド         | 型       | 説明                                     |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | リスト内のポジションのインデックス        |
| `ticket`          | `uint64` | ポジションのチケット番号                  |
| `profit`          | `double` | 現在の損益                                |
| `position_symbol` | `string` | 取引シンボル                              |

**OnEventAccountInfo フィールド:**

| フィールド         | 型       | 説明                                     |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | 口座残高                                  |
| `equity`          | `double` | 口座の Equity                             |
| `profit`          | `double` | 合計利益                                  |
| `margin`          | `double` | 使用証拠金                                |
| `margin_free`     | `double` | 余剰証拠金                                |

**ポジションタイプ enum(SUB_ENUM_POSITION_TYPE):**

| Name                      | Value | 説明                                 |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Buy ポジション(ロング)              |
| `SUB_POSITION_TYPE_SELL`  | 1     | Sell ポジション(ショート)           |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# enum 値にアクセス
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` ストリーミングメソッドは、一時的な gRPC エラーに対する保護を内蔵しており、`execute_stream_with_reconnect` による自動再接続を行います。
* **非同期ジェネレーター:** メソッドは非同期ジェネレーターを返します。`async for` を使ってデータを消費します。
* **ポーリング間隔:** ニーズに応じて間隔を選びます。間隔が短いほど更新頻度は高くなりますが、負荷も大きくなります。
* **空データの無視:** 何も変化がないときに更新をスキップするには `ignore_empty=True` を設定します(推奨)。
* **3 つのリスト:** 各更新には `new_positions`、`updated_positions`、`deleted_positions` が含まれます。
* **口座情報:** 各更新には現在の口座残高、Equity、証拠金が含まれます。
* **リソース管理:** 完了したら必ずストリームをキャンセルしてリソースを解放します。

---

## 🔗 使用例

### 1) すべてのポジションの P&L を監視

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # 500ms ごとにポーリングし、空の更新をスキップ
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # 新しいポジション
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] ポジション #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # 更新されたポジション(利益が変化)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] ポジション #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # クローズしたポジション
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] ポジション #{pos.ticket} ({pos.position_symbol}): "
                          f"最終 P&L={pos.profit:.2f}")

            # 口座サマリー
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] 残高={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, 利益={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("ストリームを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) リアルタイムの合計 P&L ダッシュボード

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # すべてのポジションを追跡
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # 新しいポジションを追加
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # 既存のポジションを更新
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # クローズしたポジションを削除
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # 合計 P&L を計算
            total_profit = sum(profit for _, profit in positions.values())

            # ダッシュボードを表示
            print("\033[2J\033[H")  # 画面をクリア
            print("=" * 60)
            print(f"リアルタイム P&L ダッシュボード")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"残高:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"証拠金:   ${acc.margin:,.2f}")
                print(f"余剰証拠金:     ${acc.free_margin:,.2f}")
                print(f"利益:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nオープンポジション: {len(positions)}")
            print(f"合計 P&L: ${total_profit:,.2f}\n")

            # 個別のポジションを表示
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nダッシュボードを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) 利益目標での自動ストップロス

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
            # 利益目標について更新されたポジションを確認
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] #{pos.ticket} の利益目標に到達: "
                          f"${pos.profit:.2f}")

                    # ポジションをクローズ
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # すべてクローズ
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # 成功
                        print(f"[SUCCESS] ポジション #{pos.ticket} をクローズしました")
                    else:
                        print(f"[FAILED] #{pos.ticket} をクローズできませんでした: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\n自動 TP を停止しています...")

    finally:
        await account.channel.close()

# 利益が $100 に達したらポジションをクローズ
asyncio.run(auto_take_profit(100.0))
```

### 4) 損失上限の保護

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
            # 過大な損失を確認
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] #{pos.ticket} の損失上限を超過: "
                          f"${pos.profit:.2f}")

                    # 緊急クローズ
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # 緊急時はより大きなスリッページを許容
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] ポジション #{pos.ticket} をクローズしました")
                    else:
                        print(f"[FAILED] クローズできませんでした: {result.error.description}")

    except KeyboardInterrupt:
        print("\n損失保護を停止しています...")

    finally:
        await account.channel.close()

# $50 を超える損失が出たらポジションをクローズ
asyncio.run(loss_limit_protection(-50.0))
```

### 5) P&L 統計トラッカー

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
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
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # 新しいポジションを追加
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # 統計を更新
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # 削除されたポジションをマーク
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # 統計を出力
        print("\n" + "=" * 70)
        print("P&L 統計レポート")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "クローズ" if s.get('closed') else "オープン"
            print(f"\nポジション #{ticket} ({s['symbol']}) - {status}")
            print(f"  最大利益:    ${s['max_profit']:>10,.2f}")
            print(f"  最大損失:      ${s['max_loss']:>10,.2f}")
            print(f"  更新回数:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  最終 P&L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  現在の P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 5 分間統計を追跡
asyncio.run(track_pnl_stats(300))
```

### 6) 口座の合計利益アラート

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # 目標に達したか確認
                if total_profit >= target and not alerted:
                    print(f"\n[目標到達]")
                    print(f"口座の合計利益: ${total_profit:.2f}")
                    print(f"残高: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # 進捗を表示
                progress = (total_profit / target) * 100
                print(f"\r利益: ${total_profit:>8.2f} "
                      f"(目標の {progress:>5.1f}%)", end="")

    except KeyboardInterrupt:
        print("\nアラートを停止しています...")

    finally:
        await account.channel.close()

# 合計利益が $500 に達したらアラート
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 関連項目

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ポジションの完全な詳細を取得(スナップショット)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - ポジションをクローズ
* [OnSymbolTick](./on_symbol_tick.md) - 価格更新をストリーミング
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 口座情報を取得(スナップショット)
