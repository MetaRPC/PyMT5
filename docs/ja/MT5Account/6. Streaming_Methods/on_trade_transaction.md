# 取引トランザクションイベントのストリーミング

> **リクエスト:** リアルタイムの取引トランザクションイベント(詳細な監査証跡)を購読します。

**API 情報:**

* **Python API:** `MT5Account.on_trade_transaction(...)`(`package/MetaRpcMT5/mt5_account.py` で定義)
* **gRPC サービス:** `mt5_term_api.SubscriptionService`
* **Proto 定義:** `OnTradeTransaction`(`mt5-term-api-subscriptions.proto` で定義)

### RPC

* **サービス:** `mt5_term_api.SubscriptionService`
* **メソッド:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **低レベルクライアント(生成コード):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        リアルタイムの取引トランザクションイベントを購読します。

        Yields:
            OnTradeTransactionData: 取引トランザクションデータ。
        """
```

**リクエストメッセージ:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 要点だけ

* **これは何か。** 詳細な取引トランザクションイベントのリアルタイムストリーム(最も包括的)。
* **なぜ必要か。** 完全な監査証跡、詳細なトランザクションログ記録、取引の検証。
* **イベント駆動。** すべてのトランザクションイベントで即座に更新が発火します。

---

## 🎯 目的

次の用途に使用します:

* 完全な取引監査ログを構築する
* 詳細なトランザクションのライフサイクルを追跡する
* 注文の状態変化を詳細に監視する
* 取引の約定を検証する
* 取引操作をデバッグする
* トランザクションベースのロジックを実装する
* 詳細なトレードジャーナルを作成する

---

## 🔽 入力

| パラメーター          | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | ストリーミングをキャンセルするためのイベント(任意)|

---

## ⬆️ 出力 - 非同期ジェネレーター

`OnTradeTransactionData` オブジェクトを yield する非同期ジェネレーターを返します。

**OnTradeTransactionData フィールド:**

| フィールド                     | 型                        | 説明                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | トランザクションタイプ                |
| `trade_transaction`           | `MqlTradeTransaction`     | 詳細なトランザクション情報            |
| `trade_request`               | `MqlTradeRequest`         | 元の取引リクエスト                    |
| `trade_result`                | `MqlTradeResult`          | 取引の約定結果                        |
| `account_info`                | `OnEventAccountInfo`      | 現在の口座状態                        |
| `terminal_instance_guid_id`   | `str`                     | ターミナルインスタンス識別子          |

**注文タイプ enum(SUB_ENUM_ORDER_TYPE):**

| Name                              | Value | 説明                                 |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | 成行買い注文                          |
| `SUB_ORDER_TYPE_SELL`             | 1     | 成行売り注文                          |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | 買い指値の待機注文                    |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | 売り指値の待機注文                    |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | 買い逆指値の待機注文                  |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | 売り逆指値の待機注文                  |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | 買いストップリミットの待機注文        |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | 売りストップリミットの待機注文        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | 反対ポジションによるクローズ          |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**注文状態 enum(SUB_ENUM_ORDER_STATE):**

| Name                              | Value | 説明                                 |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | 注文は確認済みだが、まだ承認されていない|
| `SUB_ORDER_STATE_PLACED`          | 1     | 注文が承認された                      |
| `SUB_ORDER_STATE_CANCELED`        | 2     | クライアントによって注文がキャンセルされた|
| `SUB_ORDER_STATE_PARTIAL`         | 3     | 注文が部分的に約定した                |
| `SUB_ORDER_STATE_FILLED`          | 4     | 注文が完全に約定した                  |
| `SUB_ORDER_STATE_REJECTED`        | 5     | 注文が拒否された                      |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | 注文が期限切れになった                |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | 注文が登録処理中                      |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | 注文が変更処理中                      |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | 注文が削除処理中                      |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**約定タイプ enum(SUB_ENUM_DEAL_TYPE):**

| Name                                      | Value | 説明                                 |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | 買いの約定                            |
| `SUB_DEAL_TYPE_SELL`                      | 1     | 売りの約定                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | 残高操作                              |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | クレジット操作                        |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | 追加チャージ                          |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | 訂正                                  |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | ボーナス                              |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | 手数料                                |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | 日次手数料                            |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | 月次手数料                            |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | エージェントの日次手数料              |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | エージェントの月次手数料              |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | 金利                                  |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | キャンセルされた買いの約定            |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | キャンセルされた売りの約定            |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**約定エントリー enum(SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | 説明                                 |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | ポジションへの参入                    |
| `SUB_DEAL_ENTRY_OUT`       | 1     | ポジションからの退出                  |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | ポジションのリバース                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | 反対ポジションによるクローズ          |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**約定理由 enum(SUB_ENUM_DEAL_REASON):**

| Name                                  | Value | 説明                                 |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | デスクトップターミナルから発注された約定|
| `SUB_DEAL_REASON_MOBILE`              | 1     | モバイルアプリから発注された約定      |
| `SUB_DEAL_REASON_WEB`                 | 2     | ウェブターミナルから発注された約定    |
| `SUB_DEAL_REASON_EXPERT`              | 3     | エキスパートアドバイザーによって発注された約定|
| `SUB_DEAL_REASON_SL`                  | 4     | Stop Loss の発動による約定            |
| `SUB_DEAL_REASON_TP`                  | 5     | Take Profit の発動による約定          |
| `SUB_DEAL_REASON_SO`                  | 6     | Stop Out による約定                   |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | ロールオーバーによる約定              |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | 変動証拠金による約定                  |
| `SUB_DEAL_REASON_SPLIT`               | 9     | 分割による約定                        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | コーポレートアクションによる約定      |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**注文期限タイプ enum(SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | Value | 説明                                 |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | キャンセルまで有効                    |
| `SUB_ORDER_TIME_DAY`           | 1     | 当日の取引終了まで有効                |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | 指定した日時まで有効                  |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | 指定した日まで有効                    |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**注文執行タイプ enum(SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | Value | 説明                                 |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**注文理由 enum(SUB_ENUM_ORDER_REASON):**

| Name                         | Value | 説明                                 |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | デスクトップターミナルから発注された注文|
| `SUB_ORDER_REASON_MOBILE`    | 2     | モバイルアプリから発注された注文      |
| `SUB_ORDER_REASON_WEB`       | 3     | ウェブターミナルから発注された注文    |
| `SUB_ORDER_REASON_EXPERT`    | 4     | エキスパートアドバイザーによって発注された注文|
| `SUB_ORDER_REASON_SL`        | 5     | Stop Loss によってトリガーされた注文  |
| `SUB_ORDER_REASON_TP`        | 6     | Take Profit によってトリガーされた注文|
| `SUB_ORDER_REASON_SO`        | 7     | Stop Out によってトリガーされた注文   |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**ポジションタイプ enum(SUB_ENUM_POSITION_TYPE):**

| Name                       | Value | 説明                                 |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Buy ポジション                        |
| `SUB_POSITION_TYPE_SELL`   | 1     | Sell ポジション                       |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**ポジション理由 enum(SUB_ENUM_POSITION_REASON):**

| Name                           | Value | 説明                                 |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | デスクトップターミナルからのポジション|
| `SUB_POSITION_REASON_MOBILE`   | 2     | モバイルアプリからのポジション        |
| `SUB_POSITION_REASON_WEB`      | 3     | ウェブターミナルからのポジション      |
| `SUB_POSITION_REASON_EXPERT`   | 4     | エキスパートアドバイザーからのポジション|

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction フィールド(一部):**

| Field                      | Type     | 説明                                     |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | 約定のチケット番号                        |
| `order_ticket`             | `uint64` | 注文のチケット番号                        |
| `symbol`                   | `string` | 取引シンボル                              |
| `type`                     | `enum`   | トランザクションタイプ                    |
| `order_type`               | `enum`   | 注文タイプ(market、limit、stop など)    |
| `order_state`              | `enum`   | 注文状態(started、placed など)          |
| `deal_type`                | `enum`   | 約定タイプ(buy、sell)                   |
| `order_time_type`          | `enum`   | 注文期限タイプ(GTC、DAY など)           |
| `price`                    | `double` | 価格                                     |
| `price_stop_loss`          | `double` | Stop Loss 価格                           |
| `price_take_profit`        | `double` | Take Profit 価格                         |
| `volume`                   | `double` | ボリューム                                |
| `position_ticket`          | `uint64` | ポジションのチケット                      |

**MqlTradeRequest フィールド:**

| Field         | Type     | 説明                                     |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | 取引操作のタイプ                          |
| `magic`       | `uint64` | エキスパートアドバイザー ID               |
| `order`       | `uint64` | 注文のチケット                            |
| `symbol`      | `string` | 取引シンボル                              |
| `volume`      | `double` | 要求されたボリューム                      |
| `price`       | `double` | 価格                                     |

**MqlTradeResult フィールド:**

| Field                          | Type     | 説明                                     |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | 内部リターンコード                        |
| `trade_return_code`            | `uint32` | 操作のリターンコード                      |
| `deal_ticket`                  | `uint64` | 約定のチケット                            |
| `order_ticket`                 | `uint64` | 注文のチケット                            |
| `deal_volume`                  | `double` | 約定ボリューム                            |
| `deal_price`                   | `double` | 約定価格                                  |
| `current_bid`                  | `double` | 現在の Bid 価格                          |
| `current_ask`                  | `double` | 現在の Ask 価格                          |
| `broker_comment_to_operation`  | `string` | ブローカーのコメント                      |
| `terminal_dispatch_request_id` | `uint32` | ターミナルのリクエスト ID                 |
| `return_code_external`         | `int32`  | 外部(ブローカー)のリターンコード        |

---


## 📚 チュートリアル

例を含む詳細な行ごとの説明については、以下を参照してください:
**[OnTradeTransaction - 仕組み](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` ストリーミングメソッドは、一時的な gRPC エラーに対する保護を内蔵しており、`execute_stream_with_reconnect` による自動再接続を行います。
* **非同期ジェネレーター:** メソッドは非同期ジェネレーターを返します。`async for` を使ってデータを消費します。
* **最も詳細:** これは最も包括的なトランザクションストリームで、完全なリクエスト/結果データを含みます。
* **パラメーターなし:** すべての取引トランザクションに自動的に購読します。
* **イベント駆動:** トランザクションが発生すると即座に更新が届きます(定期的ではありません)。
* **完全なライフサイクル:** 注文の発注、変更、約定、キャンセルを追跡します。
* **失敗も含む:** 成功したトランザクションと失敗したトランザクションの両方のイベントを受信します。
* **リソースを多く消費:** 最も詳細なストリームです。このレベルの詳細が不要な場合は `on_trade` を使用します。

---

## 🔗 使用例

### 1) 基本的なトランザクションモニター

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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

            print(f"\n[トランザクションイベント]")
            print(f"   タイプ: {tx.type}")
            print(f"   シンボル: {tx.symbol}")
            print(f"   注文: #{tx.order_ticket}")
            print(f"   約定: #{tx.deal_ticket}")
            print(f"   ポジション: #{tx.position_ticket}")
            print(f"   価格: {tx.price}")
            print(f"   ボリューム: {tx.volume}")
            print(f"   注文状態: {tx.order_state}")

            # リクエストがあれば表示
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   リクエスト:")
                print(f"     シンボル: {req.symbol}")
                print(f"     ボリューム: {req.volume}")
                print(f"     価格: {req.price}")

            # 結果があれば表示
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   結果:")
                print(f"     リターンコード: {res.trade_return_code}")
                print(f"     コメント: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nトランザクションモニターを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) 完全なトランザクション監査ログ

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # 監査ログに書き込み
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] トランザクションを記録: "
                      f"注文 #{tx.order_ticket}, 約定 #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\n監査ログを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) 注文ライフサイクルトラッカー

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> 状態のリスト

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # 注文の状態変化を追跡
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] 注文 #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. 状態: {state['state']}, "
                          f"タイプ: {state['type']}, "
                          f"価格: {state['price']}")

    except KeyboardInterrupt:
        print("\nライフサイクルトラッカーを停止しています...")
        print(f"\n{len(order_states)} 件の注文を追跡しました")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) 失敗したトランザクションのモニター

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # 失敗したトランザクションを確認
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # DONE 以外
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[失敗したトランザクション #{failed_count}]")
                print(f"   リターンコード: {res.trade_return_code}")
                print(f"   コメント: {res.broker_comment_to_operation}")
                print(f"   シンボル: {tx.symbol}")
                print(f"   注文: #{tx.order_ticket}")
                print(f"   要求されたボリューム: {tx.volume}")
                print(f"   価格: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   元のリクエスト:")
                    print(f"     アクション: {req.action}")
                    print(f"     シンボル: {req.symbol}")
                    print(f"     ボリューム: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nモニターを停止しています。失敗の合計: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) トランザクション統計コレクター

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # 成功/失敗を確認
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # 統計を出力
        print("\n" + "=" * 70)
        print("トランザクション統計レポート")
        print("=" * 70)
        print(f"トランザクション合計:  {stats['total_transactions']:>6,}")
        print(f"成功:          {stats['successful']:>6,}")
        print(f"失敗:              {stats['failed']:>6,}")

        print("\nタイプ別:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  タイプ {tx_type}: {count:>6,}")

        print("\n状態別:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  状態 {state}: {count:>6,}")

        print("\nシンボル別:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 5 分間統計を収集
asyncio.run(collect_transaction_stats(300))
```

### 6) リアルタイムトレードジャーナル

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # ジャーナルエントリを作成
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # 結果情報があれば追加
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # 口座残高を追加
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # エントリを表示
            print(f"\n{'=' * 70}")
            print(f"ジャーナルエントリ #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"時刻:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"シンボル:     {entry['symbol']}")
            print(f"タイプ:       {entry['type']}")
            print(f"注文:      #{entry['order_ticket']}")
            print(f"約定:       #{entry['deal_ticket']}")
            print(f"ポジション:   #{entry['position_ticket']}")
            print(f"価格:      {entry['price']}")
            print(f"ボリューム:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"状態:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"残高:    ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # 定期的にジャーナルを保存
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} 件のエントリをジャーナルに保存しました")

    except KeyboardInterrupt:
        print(f"\n\nジャーナルを停止しています。エントリの合計: {len(journal_entries)}")

        # ジャーナルをエクスポート
        with open('trade_journal.txt', 'w') as f:
            f.write("トレードジャーナル\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"エントリ #{i}\n")
                f.write(f"  時刻: {entry['timestamp']}\n")
                f.write(f"  シンボル: {entry['symbol']}\n")
                f.write(f"  注文: #{entry['order_ticket']}\n")
                f.write(f"  価格: {entry['price']}\n")
                f.write("\n")

        print(f"ジャーナルを trade_journal.txt にエクスポートしました")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 関連項目

* [OnTrade](./on_trade.md) - よりシンプルな取引イベントストリーム(詳細度は低い)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - 取引注文を送信
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - 送信前に注文を検証
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - 履歴の注文を取得
