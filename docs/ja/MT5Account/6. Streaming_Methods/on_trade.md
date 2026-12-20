# 取引イベントのストリーミング

> **リクエスト:** すべての取引関連イベント(注文、約定、ポジション)を購読します。

**API 情報:**

* **Python API:** `MT5Account.on_trade(...)`(`package/MetaRpcMT5/mt5_account.py` で定義)
* **gRPC サービス:** `mt5_term_api.SubscriptionService`
* **Proto 定義:** `OnTrade`(`mt5-term-api-subscriptions.proto` で定義)

### RPC

* **サービス:** `mt5_term_api.SubscriptionService`
* **メソッド:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **低レベルクライアント(生成コード):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        すべての取引関連イベント(注文、約定、ポジション)を購読します。

        Yields:
            OnTradeData: 取引イベントデータ。
        """
```

**リクエストメッセージ:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 要点だけ

* **これは何か。** 口座上のすべての取引活動のリアルタイムストリーム。
* **なぜ必要か。** 取引を監視し、ポジションの変化を検出し、注文の約定を追跡します。
* **イベント駆動。** 取引イベントが発生すると即座に更新が発火します。

---

## 🎯 目的

次の用途に使用します:

* すべての取引活動をリアルタイムで監視する
* ポジションがオープンまたはクローズされたときを検出する
* 待機注文のライフサイクルを追跡する
* 取引イベントのログ記録システムを構築する
* 取引通知を実装する
* ローカル状態を MT5 と同期する


---

## 🔽 入力

| パラメーター          | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | ストリーミングをキャンセルするためのイベント(任意)|

---

## ⬆️ 出力 - 非同期ジェネレーター

`OnTradeData` オブジェクトを yield する非同期ジェネレーターを返します。

**OnTradeData フィールド:**

| フィールド                     | 型                        | 説明                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | イベントタイプ                        |
| `event_data`                  | `OnTradeEventData`        | 詳細なイベント情報                    |
| `account_info`                | `OnEventAccountInfo`      | 現在の口座状態                        |
| `terminal_instance_guid_id`   | `str`                     | ターミナルインスタンス識別子          |

**OnTradeEventData フィールド(すべて repeated/リスト):**

| フィールド                     | 型                                | 説明                                 |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | 作成された新しい待機注文              |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | 削除された待機注文                    |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| 状態が変化した注文                    |
| `new_positions`               | `repeated OnTradePositionInfo`    | 新しくオープンしたポジション          |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | クローズしたポジション                |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | 変更されたポジション                  |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| 新しい履歴注文                        |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| 削除された履歴注文                    |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| 更新された履歴注文                  |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | 履歴内の新しい約定                    |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | 履歴から削除された約定                |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| 履歴内で更新された約定              |

**構造と ENUM の使い方:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - イベントグループタイプ
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── 使用: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── 使用: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── 使用: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── 使用: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── 使用: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── 使用: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── 使用: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── 使用: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**イベントグループタイプ enum(MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

`OnTradeData.type` フィールドで使用されます:

| Name           | Value | 説明                                 |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | 注文の利益イベント                    |
| `OrderUpdate`  | 1     | 注文の更新イベント                    |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**ネストされた構造で使用される enum:**

次の enum は `OnTradeEventData` 内のネストされたメッセージ型で使用されます:

| ネストされた構造              | 使用フィールド                                    | 使用される enum                                                                                                 |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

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
| `SUB_POSITION_REASON_CLIENT`   | 0     | デスクトップターミナルからオープンしたポジション|
| `SUB_POSITION_REASON_MOBILE`   | 1     | モバイルアプリからオープンしたポジション|
| `SUB_POSITION_REASON_WEB`      | 2     | ウェブターミナルからオープンしたポジション|
| `SUB_POSITION_REASON_EXPERT`   | 3     | エキスパートアドバイザーによってオープンしたポジション|
| `SUB_POSITION_REASON_SL`       | 4     | Stop Loss によってクローズしたポジション|
| `SUB_POSITION_REASON_TP`       | 5     | Take Profit によってクローズしたポジション|
| `SUB_POSITION_REASON_SO`       | 6     | Stop Out によってクローズしたポジション|

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**約定タイプ enum(SUB_ENUM_DEAL_TYPE):**

| Name                                  | Value | 説明                                 |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | 買いの約定                            |
| `SUB_DEAL_TYPE_SELL`                  | 1     | 売りの約定                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | 残高操作                              |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | クレジット操作                        |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | 追加チャージ                          |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | 訂正                                  |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | ボーナス                              |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | 手数料                                |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**約定エントリータイプ enum(SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | 説明                                 |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | 市場への参入                          |
| `SUB_DEAL_ENTRY_OUT`       | 1     | 市場からの退出                        |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | リバース                              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | 反対ポジションによるクローズ          |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**約定理由 enum(SUB_ENUM_DEAL_REASON):**

| Name                                 | Value | 説明                                 |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | デスクトップターミナルからの約定      |
| `SUB_DEAL_REASON_MOBILE`             | 1     | モバイルアプリからの約定              |
| `SUB_DEAL_REASON_WEB`                | 2     | ウェブターミナルからの約定            |
| `SUB_DEAL_REASON_EXPERT`             | 3     | エキスパートアドバイザーによる約定    |
| `SUB_DEAL_REASON_SL`                 | 4     | Stop Loss による約定                  |
| `SUB_DEAL_REASON_TP`                 | 5     | Take Profit による約定                |
| `SUB_DEAL_REASON_SO`                 | 6     | Stop Out による約定                   |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | ロールオーバーによる約定              |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | 変動証拠金による約定                  |
| `SUB_DEAL_REASON_SPLIT`              | 9     | 分割による約定                        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | コーポレートアクションによる約定      |

**使用方法:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 チュートリアル

例を含む詳細な行ごとの説明については、以下を参照してください:
**[OnTrade - 仕組み](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` ストリーミングメソッドは、一時的な gRPC エラーに対する保護を内蔵しており、`execute_stream_with_reconnect` による自動再接続を行います。
* **非同期ジェネレーター:** メソッドは非同期ジェネレーターを返します。`async for` を使ってデータを消費します。
* **パラメーターなし:** このストリームはすべての取引イベントに自動的に購読します。
* **包括的:** 注文、ポジション、約定(アクティブと履歴の両方)を追跡します。
* **イベント駆動:** イベントが発生すると即座に更新が届きます(定期的ではありません)。
* **複数のリスト:** 各更新には複数のタイプのイベントが同時に含まれることがあります。
* **リソース管理:** 完了したら必ずストリームをキャンセルしてリソースを解放します。

---

## 🔗 使用例

### 1) すべての取引イベントを監視

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

            # 新しいポジション
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[新規ポジション] #{pos.index}")

            # クローズしたポジション
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[クローズしたポジション] #{pos.index}")

            # 更新されたポジション
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[更新されたポジション] #{pos.index}")

            # 新しい待機注文
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[新規注文] #{order.index}")

            # 削除された待機注文
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[削除された注文] #{order.index}")

            # 口座情報
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] 残高: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("取引モニターを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) 取引イベントロガー

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # 新しいポジションを記録
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | インデックス: {pos.index}")

            # クローズしたポジションを記録
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | インデックス: {pos.index}")

            # 更新されたポジションを記録
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | インデックス: {pos.index}")

            # 新しい待機注文を記録
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | インデックス: {order.index}")

            # 注文の状態変化を記録
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | インデックス: {order.index}")

            # 新しい約定を記録
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | インデックス: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- 記録したイベントの合計: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nロガーを停止しています。イベントの合計: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) ポジションのオープン/クローズトラッカー

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 新しいポジションを追跡
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] ポジション #{pos.index}")
                print(f"   アクティブ: {len(active_positions)}, "
                      f"合計オープン: {total_opened}")

            # クローズしたポジションを追跡
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] ポジション #{pos.index}")
                print(f"   アクティブ: {len(active_positions)}, "
                      f"合計クローズ: {total_closed}")

            # 現在の状態を表示
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] 現在の状態:")
                print(f"   アクティブなポジション: {len(active_positions)}")
                print(f"   合計オープン: {total_opened}")
                print(f"   合計クローズ: {total_closed}")
                print(f"   勝率: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nトラッカーを停止しています...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) リアルタイム取引通知

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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

            # 新しいポジションで通知
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} 件のポジションがオープンしました")

                if trade_data.account_info:
                    print(f"   現在の残高: ${trade_data.account_info.balance:.2f}")
                    print(f"   現在の Equity: ${trade_data.account_info.equity:.2f}")

            # クローズしたポジションで通知
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} 件のポジションがクローズしました")

                if trade_data.account_info:
                    print(f"   現在の残高: ${trade_data.account_info.balance:.2f}")
                    print(f"   合計利益: ${trade_data.account_info.profit:.2f}")

            # 待機注文で通知
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} 件の待機注文が作成されました")

            # 注文の約定で通知
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} 件の待機注文が約定/キャンセルされました")

    except KeyboardInterrupt:
        print("\n通知を停止しています...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) 取引統計コレクター

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # 最終統計を出力
        print("\n" + "=" * 60)
        print("取引統計レポート")
        print("=" * 60)
        print(f"オープンしたポジション:     {stats['positions_opened']:>6,}")
        print(f"クローズしたポジション:     {stats['positions_closed']:>6,}")
        print(f"変更されたポジション:   {stats['positions_modified']:>6,}")
        print(f"作成された注文:       {stats['orders_created']:>6,}")
        print(f"削除された注文:       {stats['orders_removed']:>6,}")
        print(f"実行された約定:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5 分間統計を収集
asyncio.run(collect_trade_statistics(300))
```

### 6) リアルタイム取引シンクロナイザー

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> ポジションデータ
        self.orders = {}     # index -> 注文データ

    async def sync_trades(self, account):
        """ローカル状態を MT5 口座と同期する"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # ポジションを同期
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] ポジション #{pos.index} を追加しました")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] ポジション #{pos.index} を削除しました")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # ポジションデータを更新
                    print(f"[SYNC] ポジション #{pos.index} を更新しました")

            # 注文を同期
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] 注文 #{order.index} を追加しました")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] 注文 #{order.index} を削除しました")

            # 現在の状態を表示
            print(f"\n[STATE] ローカル状態: {len(self.positions)} ポジション, "
                  f"{len(self.orders)} 注文\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nシンクロナイザーを停止しています...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 関連項目

* [OnTradeTransaction](./on_trade_transaction.md) - より詳細なトランザクションイベント
* [OnPositionProfit](./on_position_profit.md) - ポジションの利益更新をストリーミング
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 現在のポジションのスナップショットを取得
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - 履歴の注文を取得
