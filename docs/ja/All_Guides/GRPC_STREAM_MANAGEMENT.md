# gRPC ストリーミングとサブスクリプション管理ガイド

> **完全ガイド**: PyMT5 でリアルタイムサブスクリプションを扱う方法

このドキュメントで扱う内容:

- ✅ **正しいサブスクライブ方法** — マーケットデータストリームへの購読
- ✅ **サブスクリプションの停止方法** — リソースリークを起こさずに
- ✅ **よく使うパターン** — シンプルなものから高度なものまで
- ✅ **アーキテクチャ** と組み込みの安全機構
- ✅ **トラブルシューティング** とベストプラクティス

---

## 目次

1. [クイックスタート — シンプルなサブスクリプション](#quick-start-simple-subscription)
2. [利用可能なストリーミングメソッド](#available-streaming-methods)
3. [完全なパターン（シンプル → 高度）](#complete-patterns-simple-advanced)
4. [問題: なぜストリームには管理が必要なのか](#problem-why-streams-need-management)
5. [解決策とベストプラクティス](#solutions-and-best-practices)
6. [enum を使った高度な例](#advanced-examples-with-enums)
7. [複数の同時ストリーム](#multiple-concurrent-streams)
8. [アーキテクチャと安全性](#architecture-notes)
9. [トラブルシューティング](#troubleshooting-and-async-task-leaks)

---

## クイックスタート — シンプルなサブスクリプション

### 1️⃣ 最もシンプルなパターン（自動タイムアウト）

**asyncio.wait_for を使う** — 時間が経過すると自動的に停止します:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # 接続のセットアップ
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ 10秒間ストリーミング — 自動的に停止します！
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("ストリーム終了")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(main())
```

**使いどころ:** 手軽な例、テスト、短時間のモニタリング

---

### 2️⃣ 手動制御パターン

**完全に制御したい場合** — 停止のタイミングを自分で決めます:

```python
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

    # ✅ cancellation event を作成
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"価格: {tick.bid:.5f}")

    # バックグラウンドでモニタリングを開始
    monitor_task = asyncio.create_task(monitor_prices())

    # ... 他の処理を行う ...

    # 必要になったら停止
    await asyncio.sleep(5)
    cancel_event.set()  # ストリームに停止を指示
    await asyncio.sleep(0.5)  # ストリームがクリーンアップする時間を与える

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  切断時の警告: {e}")

asyncio.run(main())
```

**使いどころ:** 長時間のモニタリング、バックグラウンドサービス、本番アプリケーション

---

## 利用可能なストリーミングメソッド

### MT5Account（低レベルストリーム）

すべてのストリーミングメソッドは、データオブジェクトを yield する **async generator** を返します。

| メソッド | 説明 | 戻り値（async generator） |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | シンボルのリアルタイム価格 tick | `OnSymbolTickData` |
| `on_trade()` | トレードイベント（注文の約定、変更など） | `OnTradeData` |
| `on_position_profit()` | ポジションの P&L 更新 | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | 注文/ポジションのチケット | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | 低レベルのトレードトランザクションイベント | `OnTradeTransactionData` |

**すべて、安全に停止するための `cancellation_event` パラメータに対応しています！**

**ドキュメント:**

- [ストリーミングメソッド概要](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**サンプル:**

- `examples/1_lowlevel/03_streaming_methods.py` - 低レベルのストリーミング例

- `examples/2_service/05_service_streaming.py` - 中レベルのストリーミング例

---

## 完全なパターン（シンプル → 高度）

### パターン1: 手軽な例（5〜10秒）

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ 自動タイムアウト — テストに最適
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(quick_stream_example())
# 5 tick または 10秒後に自動的に停止します ✅
```

---

### パターン2: イベント数で制限するストリーミング

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"最大イベント数 ({max_events}) に到達 — 停止します")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # 安全なクリーンアップを待つ
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(event_limited_streaming())
```

---

### パターン3: 条件に基づく停止

```python
async def condition_based_stop():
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

    try:
        # ✅ 特定の条件が満たされたら停止
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"価格: {tick.bid:.5f}")

            # 価格がしきい値を超えたら停止
            if tick.bid > 1.10000:
                print("目標価格に到達しました！")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(condition_based_stop())
```

---

### パターン4: 手動制御付きバックグラウンドサービス

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """バックグラウンドでモニタリングを開始"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """内部モニタリングループ"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """各 tick を処理"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # ここに独自のロジックを記述...

    async def stop(self):
        """モニタリングを安全に停止"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # クリーンアップの時間を与える
            await self.task

# 使い方:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("モニタリング中... 停止するには Ctrl+C を押してください")
    await asyncio.sleep(30)  # 30秒間モニタリング

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  切断時の警告: {e}")

asyncio.run(main())
```

---

## 問題: なぜストリームには管理が必要なのか

PyMT5 で gRPC ストリーミングを扱う際、ストリームのライフサイクルを理解することが非常に重要です:

**ストリームサブスクリプション**（`on_symbol_tick`、`on_trade` など）は、**ネットワーク接続を持つアクティブな async task** であり、明示的に停止されるまで実行され続けます。

---

## 問題の説明

### 適切なクリーンアップを行わない場合に起こること

```python
# ❌ 悪い例: ストリームが永遠に動き続ける
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ 問題: ストリームがバックグラウンドで動き続けている！
                   # ❌ 問題: gRPC 接続が閉じられていない！

    # ❌ ストリームがリソースを消費し続ける
    # ❌ ネットワーク接続が開いたまま
    # ❌ メモリが徐々に蓄積する
```

**結果:**

- バックグラウンドの async task がリソースを消費し続ける
- MT5 ターミナルが更新を送り続ける
- **async task リーク** — タスクが event loop に蓄積する
- ネットワーク接続が開いたまま
- 放置されたストリームが複数 = **深刻なリソースリーク**

---

## 解決策とベストプラクティス

## 解決策1: 常に cancellation_event を使う ✅

### パターン1: cancellation_event を早めに作成する

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ 重要: cancellation event を作成
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ ストリームに渡す
        ):
            tick = tick_data.symbol_tick
            print(f"価格: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ 正しい: 停止を指示
                break

    finally:
        # ✅ 重要: ストリームにクリーンアップの時間を与える
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(proper_cancellation())
```

### パターン2: asyncio.wait_for によるタイムアウト

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"価格: {tick_data.symbol_tick.bid:.5f}")

        # ✅ 30秒後に自動的に停止
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("ストリームがタイムアウトに達しました")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(timeout_pattern())
```

---

## 解決策2: 常に finally ブロックでクリーンアップする ✅

**重要:** 必ず切断し、ストリームのクリーンアップを待つこと

### ✅ 正しい — 適切なクリーンアップ

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # データを処理...
            pass

    finally:
        # ✅ 重要: 適切なクリーンアップ手順
        # ステップ1: すべてのストリームに停止を指示
        cancel_event.set()

        # ステップ2: 安全なクリーンアップを待つ（0.5〜1.0秒）
        await asyncio.sleep(0.5)

        # ステップ3: gRPC チャネルを閉じる
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(proper_cleanup())
```

---

## よくあるストリーミングのミス

### ❌ ミス1: cancellation event がない

```python
# ❌ 間違い: ストリームを安全に停止する手段がない
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # 停止したくても — 安全に停止できません！
```

**修正:**
```python
# ✅ 正しい: いつでも安全に停止できる
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # これで cancel_event.set() を呼んで停止できる
```

---

### ❌ ミス2: クリーンアップせずに break する

```python
# ❌ 間違い: break ではリソースがクリーンアップされない
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ ストリームはまだ動いている！

    # ❌ クリーンアップなし — リソースリーク！
```

**修正:**
```python
# ✅ 正しい: finally で適切にクリーンアップ
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ クリーンアップの時間
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")
```

---

### ❌ ミス3: 切断しない

```python
# ❌ 間違い: チャネルが一度も閉じられない
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # 処理...
        pass

    # ❌ 切断を忘れた — 接続リーク！
```

**修正:**
```python
# ✅ 正しい: 必ず finally で切断する
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # 処理...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ 重要: gRPC チャネルを閉じる
```

---

## enum を使った高度な例

### 例1: トレードイベントをタイプでフィルタリング

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    protobuf enum を使ってトレードイベントを監視し、タイプでフィルタリングします。
    SUB_ENUM_TRADE_TRANSACTION_TYPE の扱い方を示します。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ フィルタリングに protobuf enum を使用
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("トレードトランザクションを監視中（タイプでフィルタリング）...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ enum を使ってトランザクションタイプでフィルタリング
                if tx.type == ORDER_ADD:
                    print(f"[新規注文] チケット={tx.order_ticket}, シンボル={tx.symbol}, "
                          f"価格={tx.price:.5f}, ボリューム={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[注文削除] チケット={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[新規約定] 約定={tx.deal_ticket}, 注文={tx.order_ticket}, "
                          f"シンボル={tx.symbol}, 価格={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(filter_trade_events())
```

---

### 例2: ポジションを利益で並べ替えてフィルタリング

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    ポジションの利益を監視し、P&L で並べ替えます。
    ストリーミングを使った高度なデータ処理を示します。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("ポジションを監視中（利益で並べ替え）...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ 更新されたポジションをすべて収集
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ 利益で並べ替え（降順 — 勝ちポジションが先）
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] 総ポジション数: {len(positions_sorted)}")
            print(f"{'シンボル':<10} {'チケット':<10} {'利益':<12} {'ステータス':<10}")
            print("-" * 60)

            # ✅ 上位5つの勝ちと上位5つの負けを表示
            for pos in positions_sorted[:5]:  # 上位5つの勝ち
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... 中間のポジションは省略 ...")

            for pos in positions_sorted[-5:]:  # 上位5つの負け
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ 統計を計算
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"合計 P&L: {total_profit:+.2f} | 勝ち: {winners} | 負け: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### 例3: 注文を状態とタイプでフィルタリング

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    トレードイベントを監視し、注文を状態とタイプでフィルタリングします。
    複数の enum を使った複雑なフィルタリングを示します。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ フィルタリング用の enum 値を定義
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("待機注文を監視中（状態でフィルタリング）...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ 新規注文を処理 — 待機中の指値注文のみフィルタリング
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[新規待機注文] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"ボリューム={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ 状態が変化した注文を処理 — 約定済みまたはキャンセルのみ表示
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] 注文 #{current.ticket} が約定しました: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] 注文 #{current.ticket} がキャンセルされました: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(filter_orders_by_state())
```

---

### 例4: 複数シンボルの tick 集約と並べ替え

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    複数シンボルの tick を集約し、spread で並べ替えます。
    複数シンボルを使った高度なデータ処理を示します。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ 各シンボルの最新 tick を追跡
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"{len(symbols)} シンボルを監視中、spread で並べ替え...")
        print("-" * 80)

        update_interval = 5  # 5 tick ごとに並べ替えた結果を表示
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ シンボルの最新 tick を更新
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ N tick ごとに並べ替えたサマリーを表示
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] tick サマリー（spread で並べ替え）:")
                print("-" * 80)
                print(f"{'ランク':<6} {'シンボル':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'tick数':<8}")
                print("-" * 80)

                # ✅ spread を計算して並べ替え
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # spread で並べ替え（昇順 — 最も狭いものが先）
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ 並べ替えた結果を表示
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # 4桁の通貨ペア用
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"受信した tick の合計: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## 複数の同時ストリーム

### 例: 複数のストリームを同時に実行

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    複数のストリーミングメソッドを同時に実行します。
    複数ストリームの適切な管理方法を示します。
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ すべてのストリームで単一の cancellation event
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """tick データを監視"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK エラー] {e}")

    async def stream_trades():
        """トレードイベントを監視"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] イベントを受信: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE エラー] {e}")

    async def stream_profits():
        """ポジションの利益を監視"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} 件のポジションを更新")
        except Exception as e:
            print(f"[PROFIT エラー] {e}")

    async def auto_stop(duration: float):
        """指定時間後に自動停止"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] {duration} 秒後に自動停止します...")
        cancel_event.set()

    try:
        print("複数の同時ストリームを開始中...")
        print("-" * 60)

        # ✅ すべてのストリームを同時に実行
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # 30秒後にすべて停止
        )

    finally:
        # ✅ cancellation event が set されていることを確認
        cancel_event.set()

        # ✅ すべてのストリームのクリーンアップを待つ
        await asyncio.sleep(0.5)

        # ✅ 切断（チャネルを閉じる）
        try:
            await account.disconnect()
            print("[DONE] すべてのストリームが安全に停止しました")
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## アーキテクチャに関するメモ

### MT5Account における Python ストリーミングの仕組み

**🔑 重要な理解:**

**すべてのストリーミングメソッド**（`on_symbol_tick`、`on_trade`、`on_position_profit`、`on_trade_transaction`、`on_positions_and_pending_orders_tickets`）は、内部的に **同じ隠れた仕組み** を使用します: `execute_stream_with_reconnect`。

これが理由で:
- while ループの挙動は **すべての** ストリーミング操作に適用される
- `cancellation_event` の仕組みは **すべての** ストリーミングメソッドで必要
- リソースクリーンアップのルールはすべてのストリーミング操作で **同一**

**ユーザーはこれを直接目にしません** — `account.on_symbol_tick()` を呼ぶと、内部で無限再接続ループを含む `execute_stream_with_reconnect` が呼ばれます。

**データフロー:**

```
ユーザーコード（async for ループ）
    ↓
async generator（データを yield）
    ↓
execute_stream_with_reconnect（バックグラウンド async task）
    ↓
gRPC ClientStream
    ↓
ネットワーク（MT5 ターミナルへ）
```

**キャンセルの伝播:**
```
ユーザーコード → cancellation_event → async generator → gRPC 呼び出し → ネットワーク
```

**cancellation_event を set すると:**

1. ユーザーがコードで `cancel_event.set()` を呼ぶ
2. while ループが次の反復で条件をチェック:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # .set() 後 → 両方の条件が False → ループが停止
   ```
3. 現在の反復が完了（async for が最後のデータを yield）
4. `finally` ブロックが実行 → `stream.cancel()` が gRPC ストリームを閉じる ✅
5. ループが抜ける（新しいストリームは作成されない）
6. ネットワーク接続が閉じる
7. リソースが解放される ✅

**重要なポイント:** while ループは **各反復ごとに** `cancellation_event.is_set()` をチェックします。`.set()` を呼ぶと、現在のストリームが終了した後にループが抜けます。

### MT5Account のクリーンアップ機構

⚠️ **重要:** この仕組みは **すべてのストリーミングメソッドの内部** にあります。いずれかのストリーミングメソッド（`on_symbol_tick`、`on_trade` など）を呼ぶと、実際には裏で `execute_stream_with_reconnect` を使っています。

`execute_stream_with_reconnect` メソッドには、自動的なストリームクリーンアップを備えた再接続ロジックが組み込まれています:

```python
# MT5Account 内（実際の構造）
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ 重要: 無限再接続ループ
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # ユーザーにデータを yield
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # ネットワークエラー → 再接続を試みる
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ 常に現在の gRPC ストリームを閉じる

        # 再接続ロジック
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ ループが続く → 新しいストリームを作成
        else:
            break  # ここでのみ抜ける
```

**これが意味すること:**

✅ **行うこと:**
- 現在の gRPC ストリームを自動的に閉じる（`finally` ブロック内で）
- ネットワークエラーを自動再接続で処理
- 個々のストリームごとにリソースをクリーンアップ

⚠️ **行わないこと:**
- `cancellation_event` なしで **再接続ループを停止する** こと
- 新しいストリームが作成されるのを **防ぐ** こと

**重要な理解:**

```python
# ❌ cancellation_event なしの場合:
async for tick in account.on_symbol_tick(["EURUSD"]):  # cancellation_event がない！
    if count >= 10:
        break  # ユーザーが break → 現在のストリームは閉じる ✅
                # しかし while ループは続く → 新しいストリームを作成 ❌
                # → リーク: 孤立したストリームが動き続ける

# ✅ cancellation_event ありの場合:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # while ループを停止 ✅
        break               # 現在のストリームは閉じる ✅
                            # → クリーン: 新しいストリームは作成されない
```

**結論:**

- ✅ `stream.cancel()` は **現在の** ストリームをクリーンアップする
- ❌ **再接続 while ループ** を停止できるのは `cancellation_event.set()` **だけ**
- 🔑 **仕組み**: `while cancellation_event is None or not cancellation_event.is_set()` が各反復でチェックする
- 🔴 **cancellation_event なし** → while 条件が常に True → ループが永遠に動く → **リーク**
- 🔴 **cancellation_event はあるが .set() しない** → while 条件が True のまま → ループが永遠に動く → **リーク**
- ✅ **cancellation_event.set() あり** → while 条件が False になる → ループが停止 → **クリーン**
- ✅ gRPC 接続を解放するために **必ず `disconnect()` を呼ぶ** こと（チャネルを閉じます）

---

## 推奨事項

### ✅ すべきこと:

1. **ストリーミングメソッドでは常に `cancellation_event` を使う**
2. **終了前に必ず `cancel_event.set()` を呼ぶ**
3. **クリーンアップには常に `try/finally` ブロックを使う**
4. **cancellation_event を set した後は必ず 0.5〜1.0秒待つ**
5. **必ず finally ブロックで切断する**: `await account.disconnect()`
6. **自動タイムアウトには `asyncio.wait_for()` を使う**
7. **複数のストリームを同時に実行するには `asyncio.gather()` を使う**

### ❌ してはいけないこと:

1. **cancellation_event なしでストリーミングを始めない**
2. **cancellation_event を set せずにループから break しない**
3. **クリーンアップコードのある finally ブロックを忘れない**
4. **キャンセル後の待機時間を省略しない**
5. **ストリーミング後にチャネルを開いたままにしない**
6. **ストリームからの例外を無視しない**

---

## トラブルシューティングと async task リーク

### タスクリークの確認

```python
import asyncio

async def check_task_leaks():
    # ストリーミング前
    before = len(asyncio.all_tasks())
    print(f"実行前のタスク数: {before}")

    # ここにストリーミングコードを記述...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  切断時の警告: {e}")

    # ストリーミング後（クリーンアップのため少し待つ）
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"実行後のタスク数: {after}")
    print(f"リークしたタスク数: {after - before}")
    # 適切にクリーンアップされていれば 0〜1 のはず

asyncio.run(check_task_leaks())
```

### 保留中のタスクのデバッグ

```python
import asyncio

async def debug_pending_tasks():
    # すべてのタスクを取得
    tasks = asyncio.all_tasks()

    print(f"保留中のタスクの合計: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"タスク {i}: {task.get_name()}")
        print(f"  コルーチン: {task.get_coro()}")
        print(f"  完了: {task.done()}")
        if not task.done():
            print(f"  ⚠️  まだ実行中です！")
        print()
```

### よくあるリークのパターン

1. **cancellation_event を使っていない:**
   ```python
   # ❌ リーク: ストリームが停止しない
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # cancellation_event パラメータを忘れた
       pass
   ```

2. **cancellation_event を set していない:**
   ```python
   # ❌ リーク: break 後もストリームが動き続ける
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # cancel_event.set() を忘れた
   ```

3. **チャネルを閉じていない:**
   ```python
   # ❌ リーク: 接続が開いたまま
   cancel_event.set()
   await asyncio.sleep(0.5)
   # await account.disconnect() を忘れた
   ```

---

## 関連項目

* **[ストリーミングメソッド概要](../MT5Account/MT5Account.Master.Overview.md)** — ストリーミングメソッドの完全なドキュメント
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** — tick ストリーミングのリファレンス
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** — トレードイベントのリファレンス
* **[Python asyncio ドキュメント](https://docs.python.org/3/library/asyncio.html)** — 公式 asyncio ガイド
* **[gRPC Python](https://grpc.io/docs/languages/python/)** — 公式 gRPC Python ガイド

---

**覚えておいてください:** ストリームはリアルタイムのマーケットデータのための強力なツールですが、適切なライフサイクル管理が必要です。cancellation_event を使いこなし、必ず finally ブロックでクリーンアップすれば、ストリーミングコードは堅牢でリークのないものになります。良いストリーミングを！🚀
