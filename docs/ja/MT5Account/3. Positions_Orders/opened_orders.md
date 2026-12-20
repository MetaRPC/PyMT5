# 現在オープン中の注文とポジションを取得する

> **リクエスト:** 現在オープン中のすべての注文とポジションの完全なスナップショットを、詳細情報付きで取得します。

**API 情報:**

* **低レベル API:** `MT5Account.opened_orders(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.AccountHelper`
* **Proto 定義:** `OpenedOrders`（`mt5-term-api-account-helper.proto` で定義）

### RPC

* **サービス:** `mt5_term_api.AccountHelper`
* **メソッド:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **低レベルクライアント（生成済み）:** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 要点のみ

* **これは何か。** すべての保留中の注文とオープンポジションの包括的な詳細を取得します。
* **なぜ必要か。** 完全な注文/ポジションの詳細を含む、現在のトレード状態の全体像を把握できます。
* **いつ使うか。** 完全な詳細が必要なときに使用します。件数だけなら `positions_total()`、ticket ID のみなら `opened_orders_tickets()` を使用します。

---

## 🎯 目的

現在の注文とポジションの詳細情報を取得するために使用します:

* すべての保留中の注文を取得する（Buy Limit、Sell Stop など）
* すべてのオープンポジションを取得する（P/L 付きの Buy/Sell）
* 現在のトレード状態を監視する
* ポジション管理ロジックを実装する
* 現在の注文/ポジションを UI に表示する
* 合計エクスポージャーを計算する

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**-> [opened_orders - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## メソッドシグネチャ

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**リクエストメッセージ:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**レスポンスメッセージ:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 入力

| パラメータ    | 型                                | 説明                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`（enum） | 注文のソートモード（時刻または ticket ID 順） |
| `deadline`    | `datetime`（任意）                | gRPC 呼び出しの期限（UTC datetime）                    |
| `cancellation_event` | `asyncio.Event`（任意）     | 操作をキャンセルするための event                 |

**deadline のオプション:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ソートモードと deadline を指定
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# デフォルトのソート（オープン時刻の昇順）
data = await account.opened_orders()
```

---

## ⬆️ 出力 - `OpenedOrdersData`

| フィールド        | 型                          | Python の型               | 説明                                     |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | 保留中の注文のリスト                     |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | オープンポジションのリスト               |

**戻り値:** このメソッドは、両方のリストを属性としてアクセスできる `OpenedOrdersData` オブジェクトを返します。

### `OpenedOrderInfo`（`opened_orders` の項目）— 保留中の注文

| フィールド             | 型                            | 説明                                                   |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | 結果リスト内の 0 始まりのインデックス                  |
| `ticket`               | `uint64`                      | 注文の ticket（一意の id）                             |
| `price_current`        | `double`                      | 現在の市場価格                                         |
| `price_open`           | `double`                      | 注文の要求/オープン価格                                |
| `stop_limit`           | `double`                      | stop-limit のトリガー価格                              |
| `stop_loss`            | `double`                      | Stop Loss 価格                                         |
| `take_profit`          | `double`                      | Take Profit 価格                                       |
| `volume_current`       | `double`                      | 残り（未約定）の数量（lots）                           |
| `volume_initial`       | `double`                      | 初期の数量（lots）                                     |
| `magic_number`         | `int64`                       | Expert Advisor の magic number                         |
| `reason`               | `int32`                       | 注文作成の理由コード                                   |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | 注文タイプ（buy/sell/limit/stop/…）                    |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | 注文の state（placed/filled/…）                        |
| `time_expiration`      | `Timestamp`                   | 有効期限（サーバー時刻）                               |
| `time_setup`           | `Timestamp`                   | 発注時刻（サーバー時刻）                               |
| `time_done`            | `Timestamp`                   | 執行/キャンセル時刻（サーバー時刻）                    |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| 約定ポリシー                                           |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | 有効期限ポリシー                                       |
| `position_id`          | `int64`                       | この注文が属するポジション id                          |
| `position_by_id`       | `int64`                       | 反対ポジションの id（close-by 用）                     |
| `symbol`               | `string`                      | トレードシンボル                                       |
| `external_id`          | `string`                      | ブローカー側の外部 id                                  |
| `comment`              | `string`                      | 注文コメント                                           |
| `account_login`        | `int64`                       | 口座ログイン（所有者）                                 |
| `time_expiration_utc`  | `Timestamp`                   | 有効期限（UTC）                                        |
| `time_setup_utc`       | `Timestamp`                   | 発注時刻（UTC）                                        |
| `time_done_utc`        | `Timestamp`                   | 執行/キャンセル時刻（UTC）                             |

### `PositionInfo`（`position_infos` の項目）— オープンポジション

| フィールド              | 型                          | 説明                                        |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | 結果リスト内の 0 始まりのインデックス       |
| `ticket`                | `uint64`                    | ポジションの ticket（一意の id）            |
| `open_time`             | `Timestamp`                 | ポジションのオープン時刻（サーバー時刻）    |
| `volume`                | `double`                    | ポジションの数量（lots）                    |
| `price_open`            | `double`                    | オープン価格                                |
| `stop_loss`             | `double`                    | Stop Loss 価格                              |
| `take_profit`           | `double`                    | Take Profit 価格                            |
| `price_current`         | `double`                    | 現在の市場価格                              |
| `swap`                  | `double`                    | 累積した swap                               |
| `profit`                | `double`                    | 現在の含み損益                              |
| `last_update_time`      | `Timestamp`                 | 最終更新時刻（サーバー時刻）                |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | ポジションタイプ（buy/sell）                |
| `magic_number`          | `int64`                     | Expert Advisor の magic number              |
| `identifier`            | `int64`                     | ポジション識別子                            |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | ポジションがオープンされた理由              |
| `symbol`                | `string`                    | トレードシンボル                            |
| `comment`               | `string`                    | ポジションコメント                          |
| `external_id`           | `string`                    | ブローカー側の外部 id                       |
| `position_commission`   | `double`                    | ポジションの手数料                          |
| `account_login`         | `int64`                     | 口座ログイン（所有者）                      |
| `open_time_utc`         | `Timestamp`                 | ポジションのオープン時刻（UTC）             |
| `last_update_time_utc`  | `Timestamp`                 | 最終更新時刻（UTC）                         |

---

## 🧱 関連する enum（proto より）

> **注意:** Python コードでは、account_helper_pb2 モジュールの enum を使用できます。このメソッドは **7 個の enum** と合計 **40 個の定数** を使用します。

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

`mt5-term-api-account-helper.proto` で定義。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | オープン時刻でソート（古い順） |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | オープン時刻でソート（新しい順） |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | ticket ID でソート（昇順） |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | ticket ID でソート（降順） |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE`（`OpenedOrderInfo.type` フィールド用）

`mt5-term-api-account-helper.proto` で定義。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | 成行 Buy 注文（ロングポジション） |
| `BMT5_ORDER_TYPE_SELL` | 1 | 成行 Sell 注文（ショートポジション） |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 保留中注文 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 保留中注文 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 保留中注文 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 保留中注文 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 注文 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 注文 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | 反対ポジションでクローズする注文 |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 注文タイプを確認する
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit 注文: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE`（`OpenedOrderInfo.state` フィールド用）

`mt5-term-api-account-helper.proto` で定義。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | 注文はチェック済みだが、まだブローカーに受理されていない |
| `BMT5_ORDER_STATE_PLACED` | 1 | 注文が受理された |
| `BMT5_ORDER_STATE_CANCELED` | 2 | クライアントによって注文がキャンセルされた |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | 注文が部分的に執行された |
| `BMT5_ORDER_STATE_FILLED` | 4 | 注文が完全に執行された |
| `BMT5_ORDER_STATE_REJECTED` | 5 | 注文が拒否された |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | 注文が期限切れになった |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | 注文を登録中（トレードシステムへ発注中） |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | 注文を変更中（パラメータを変更中） |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | 注文を削除中（トレードシステムから削除中） |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 注文の state を確認する
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"注文 {order.ticket} はアクティブです")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`（`OpenedOrderInfo.type_filling` フィールド用）

`mt5-term-api-account-helper.proto` で定義。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - 完全に約定するかキャンセルする |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - 利用可能な数量を約定する |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return 執行モード |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - 板に注文を置く |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# filling タイプを確認する
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"注文 {order.ticket} は Fill-or-Kill を使用しています")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`（`OpenedOrderInfo.type_time` フィールド用）

`mt5-term-api-account-helper.proto` で定義。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day（その日の終わりまで） |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time（指定時刻まで） |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day（指定日の終わりまで） |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# time タイプを確認する
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"注文 {order.ticket} は GTC です")
```

### `BMT5_ENUM_POSITION_TYPE`（`PositionInfo.type` フィールド用）

`mt5-term-api-account-helper.proto` で定義。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Buy ポジション（ロング） |
| `BMT5_POSITION_TYPE_SELL` | 1 | Sell ポジション（ショート） |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ポジションタイプを確認する
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"ロングポジション: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON`（`PositionInfo.reason` フィールド用）

`mt5-term-api-account-helper.proto` で定義。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | クライアントが手動でオープンしたポジション |
| `BMT5_POSITION_REASON_MOBILE` | 1 | モバイルアプリ経由でオープンされたポジション |
| `BMT5_POSITION_REASON_WEB` | 2 | web プラットフォーム経由でオープンされたポジション |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Expert Advisor によってオープンされたポジション |
| `ORDER_REASON_SL` | 4 | Stop Loss によってクローズされたポジション |
| `ORDER_REASON_TP` | 5 | Take Profit によってクローズされたポジション |
| `ORDER_REASON_SO` | 6 | Stop Out によってクローズされたポジション |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ポジションの理由を確認する
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"ポジション {pos.ticket} は EA によってオープンされました")
```

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続機能があり、一時的な gRPC エラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に（またはサーバーのタイムアウトまで）待機します。
* **2 つの別々のリスト:** 注文とポジションは別々のリストで返されます。両方を確認してください。
* **接続が必要:** このメソッドを使用する前に `connect_by_host_port()` または `connect_by_server_name()` を呼び出す必要があります。
* **完全な詳細:** このメソッドは完全な注文/ポジション情報を返します。より軽量なペイロードには `opened_orders_tickets()` を使用してください。
* **スレッドセーフティ:** すべての async メソッドは、複数の asyncio タスクから同時に呼び出しても安全です。
* **UUID の扱い:** ターミナルインスタンスの UUID は、指定されない場合サーバーによって自動生成されます。明示的に制御したい場合（例: ストリーミングのシナリオ）は、コンストラクタに `id_=uuid4()` を渡してください。

---

## 🔗 使用例

### 1) すべてのオープン中の注文とポジションを取得する

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"保留中の注文: {len(data.opened_orders)}")
        print(f"オープンポジション: {len(data.position_infos)}")

        # ポジションを表示する
        for pos in data.position_infos:
            print(f"ポジション #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # 注文を表示する
        for order in data.opened_orders:
            print(f"注文 #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 注文とポジションを別々にカウントする

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """オープン中の注文とポジションの概要を取得する"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] 保留中の注文: {summary['orders_count']}")
    print(f"[OK] オープンポジション: {summary['positions_count']}")
    print(f"[OK] 合計: {summary['total_count']}")

    return summary

# 使い方:
summary = await get_opened_summary(account)
```

### 3) 合計の含み P/L を計算する

```python
async def get_total_profit(account: MT5Account) -> float:
    """すべてのポジションから合計の含み損益を計算する"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"合計の含み P/L: ${total_profit:+.2f}")
    return total_profit

# 使い方:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] 口座は損失中です: ${profit:.2f}")
```

### 4) シンボルでポジションを検索する

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """特定のシンボルのすべてのオープンポジションを取得する"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] {symbol} のポジションが {len(positions)} 件見つかりました")
    return positions

# 使い方:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) ポジションを詳細付きで表示する

```python
async def display_positions(account: MT5Account):
    """すべてのポジションを整形して表示する"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] オープンポジションはありません")
        return

    print(f"\n{'='*80}")
    print(f"オープンポジション ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'シンボル':<10} {'数量':<8} {'価格':<10} {'現在':<10} {'利益':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'合計:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# 使い方:
await display_positions(account)
```

### 6) 新しい注文/ポジションを監視する

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """注文/ポジションの変化を監視する"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # 現在のすべての tickets を収集する
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # 新しい項目を検出する
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] 新しい {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] クローズされた {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 使い方:
# await monitor_opened(account, interval=5.0)
```

### 7) 利益順にソートしたポジションを取得する

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """パフォーマンスが最も悪いポジションを取得する"""
    data = await account.opened_orders()

    # 利益でソート（悪い順）
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nワースト {limit} ポジション:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# 使い方:
worst = await get_worst_positions(account, limit=5)
```

### 8) シンボルにオープンポジションがあるか確認する

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """シンボルにオープンポジションがあるか確認する"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] {symbol} のポジションが見つかりました")
    else:
        print(f"[INFO] {symbol} のポジションはありません")

    return has_pos

# 使い方:
if not await has_position_for_symbol(account, "EURUSD"):
    print("新しい EURUSD ポジションを開けます")
```

---

## よくあるパターン

### ポジションの素早い検索

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """ticket で特定のポジションを検索する"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### シンボルごとのエクスポージャーを計算する

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """シンボルごとの合計数量を計算する"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 関連項目

* [positions_total](./positions_total.md) - 件数のみを取得する（より高速）
* [opened_orders_tickets](./opened_orders_tickets.md) - ticket ID のみを取得する
* [positions_history](./positions_history.md) - 過去のクローズ済みポジションを取得する
* [order_history](./order_history.md) - 過去の注文を取得する
