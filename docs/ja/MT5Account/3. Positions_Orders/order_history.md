# 過去の注文を取得する

> **リクエスト:** 指定した時間範囲内の過去の注文データを、ページネーション対応で取得します。

**API 情報:**

* **低レベル API:** `MT5Account.order_history(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.AccountHelper`
* **Proto 定義:** `OrderHistory`（`mt5-term-api-account-helper.proto` で定義）
* **このメソッドの enum:** 8 個の enum、合計 66 個の定数（入力 1、出力 7）

### RPC

* **サービス:** `mt5_term_api.AccountHelper`
* **メソッド:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **低レベルクライアント（生成済み）:** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 要点のみ

* **これは何か。** 時間範囲内の過去の注文と約定を、ソートとページネーション付きで取得します。
* **なぜ必要か。** トレード履歴を分析し、統計を計算し、注文を監査できます。
* **いつ使うか。** 注文履歴にはこれを使用します。クローズ済みポジションには `positions_history()` を使用します。

---

## 🎯 目的

過去のトレードデータを取得するために使用します:

* 日付範囲内の過去の注文と約定を取得する
* トレードのパフォーマンスを分析する
* 損益の統計を計算する
* トレード活動を監査する
* トレード履歴をエクスポートする
* 大きなデータセット向けのページネーション対応

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**-> [order_history - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## メソッドシグネチャ

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**リクエストメッセージ:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**レスポンスメッセージ:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 入力

| パラメータ      | 型                                   | 説明                                                 |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime`（必須）                   | 履歴クエリの開始時刻（サーバー時刻）                 |
| `to_dt`         | `datetime`（必須）                   | 履歴クエリの終了時刻（サーバー時刻）                 |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`（enum） | ソートモード（時刻または ticket ID 順）      |
| `page_number`   | `int`（任意）                        | ページネーションのページ番号（デフォルト 0）         |
| `items_per_page`| `int`（任意）                        | 1 ページあたりの項目数（デフォルト 0 = すべて）      |
| `deadline`      | `datetime`（任意）                   | gRPC 呼び出しの期限（UTC datetime）                  |
| `cancellation_event` | `asyncio.Event`（任意）         | 操作をキャンセルするための event                     |

**使い方:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 直近 7 日間の履歴を取得する
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ 出力 - `OrdersHistoryData`

| フィールド      | 型                      | Python の型           | 説明                                     |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | レコードの総数（全ページ）               |
| `pageNumber`    | `int32`                 | `int`                 | 現在のページ番号                         |
| `itemsPerPage`  | `int32`                 | `int`                 | 1 ページあたりの項目数                   |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | 過去の注文/約定レコードのリスト          |
| `next_page_token` | `string`              | `str`                 | 次ページのカーソル（最後の場合は空）     |

**各 HistoryData の内容:**

| フィールド      | 型                 | 説明                                                 |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | 結果セット内のインデックス                           |
| `history_order` | `OrderHistoryData` | 注文の詳細（該当する場合）                           |
| `history_deal`  | `DealHistoryData`  | 約定の詳細（該当する場合）                           |

**OrderHistoryData のフィールド:**

- `ticket` (uint64) - 注文の ticket 番号
- `setup_time` (Timestamp) - 注文の設定時刻
- `done_time` (Timestamp) - 注文の執行時刻
- `state` (BMT5_ENUM_ORDER_STATE) - 注文の state
- `price_current` (double) - 現在価格
- `price_open` (double) - 注文のオープン価格
- `stop_limit` (double) - stop limit 価格
- `stop_loss` (double) - stop loss のレベル
- `take_profit` (double) - take profit のレベル
- `volume_current` (double) - 現在の数量
- `volume_initial` (double) - 初期の数量
- `magic_number` (int64) - Expert Advisor の ID
- `type` (BMT5_ENUM_ORDER_TYPE) - 注文タイプ
- `time_expiration` (Timestamp) - 注文の有効期限
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - filling タイプ
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - 注文の有効期間
- `position_id` (uint64) - ポジションの ticket
- `symbol` (string) - シンボル名
- `external_id` (string) - 外部 ID
- `comment` (string) - 注文コメント
- `account_login` (int64) - 口座ログイン
- `setup_time_utc` (Timestamp) - 注文の設定時刻（UTC）
- `done_time_utc` (Timestamp) - 注文の執行時刻（UTC）
- `time_expiration_utc` (Timestamp) - 注文の有効期限（UTC）

**DealHistoryData のフィールド:**

- `ticket` (uint64) - 約定の ticket 番号
- `profit` (double) - 約定の利益
- `commission` (double) - 手数料
- `fee` (double) - 追加手数料
- `price` (double) - 約定価格
- `stop_loss` (double) - 約定時の stop loss レベル
- `take_profit` (double) - 約定時の take profit レベル
- `swap` (double) - swap
- `volume` (double) - 約定の数量
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - エントリータイプ
- `time` (Timestamp) - 約定時刻
- `type` (BMT5_ENUM_DEAL_TYPE) - 約定タイプ
- `reason` (BMT5_ENUM_DEAL_REASON) - 約定の理由
- `position_id` (uint64) - ポジション ID
- `comment` (string) - 約定コメント
- `symbol` (string) - シンボル名
- `external_id` (string) - 外部 ID
- `account_login` (int64) - 口座ログイン
- `time_utc` (Timestamp) - 約定時刻（UTC）
- `order` (uint64) - この約定を生成した注文の ticket
- `magic` (int64) - Expert Advisor の magic number

---

## 🧱 関連する enum（proto より）

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto` で定義。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | オープン時刻の昇順でソート |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | オープン時刻の降順でソート |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | クローズ時刻の昇順でソート |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | クローズ時刻の降順でソート |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | ticket ID の昇順でソート |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | ticket ID の降順でソート |

**使い方:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

`mt5-term-api-account-helper.proto` で定義。`OrderHistoryData` で注文の state を示すために使用されます。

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

# 履歴内の注文の state を確認する
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"注文 {item.history_order.ticket} は執行されました")
```

### `BMT5_ENUM_ORDER_TYPE`

`mt5-term-api-account-helper.proto` で定義。`OrderHistoryData` で注文タイプを示すために使用されます。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | 成行 Buy 注文 |
| `BMT5_ORDER_TYPE_SELL` | 1 | 成行 Sell 注文 |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 保留中注文 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 保留中注文 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 保留中注文 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 保留中注文 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 保留中注文 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 保留中注文 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | 反対ポジションでクローズ |

**使い方:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# buy 注文をフィルタリングする
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy 注文: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

`mt5-term-api-account-helper.proto` で定義。`OrderHistoryData` で注文の filling タイプを示すために使用されます。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**使い方:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# filling タイプを確認する
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK 注文: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

`mt5-term-api-account-helper.proto` で定義。`OrderHistoryData` で注文の有効期間を示すために使用されます。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | 当日のトレード日まで有効 |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | 指定日まで有効 |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | 指定日まで有効 |

**使い方:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# time タイプを確認する
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC 注文: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

`mt5-term-api-account-helper.proto` で定義。`DealHistoryData` で約定のエントリータイプを示すために使用されます。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | エントリーイン |
| `BMT5_DEAL_ENTRY_OUT` | 1 | エントリーアウト |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | リバース |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Close by |

**使い方:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 約定のエントリータイプを確認する
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"エントリーインの約定: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

`mt5-term-api-account-helper.proto` で定義。`DealHistoryData` で約定タイプを示すために使用されます。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | 残高 |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | クレジット |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | 追加の請求 |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | 修正 |
| `BMT5_DEAL_TYPE_BONUS` | 6 | ボーナス |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | 追加の手数料 |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | 日次の手数料 |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | 月次の手数料 |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | 日次のエージェント手数料 |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | 月次のエージェント手数料 |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | 金利 |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | キャンセルされた buy 約定 |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | キャンセルされた sell 約定 |
| `BMT5_DEAL_DIVIDEND` | 15 | 配当 |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | フランクド配当 |
| `BMT5_DEAL_TAX` | 17 | 税金 |

**使い方:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# buy/sell の約定をフィルタリングする
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Buy 約定: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"残高操作: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

`mt5-term-api-account-helper.proto` で定義。`DealHistoryData` で約定の理由を示すために使用されます。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | 手動で発注された約定 |
| `BMT5_DEAL_REASON_MOBILE` | 1 | モバイルから発注された約定 |
| `BMT5_DEAL_REASON_WEB` | 2 | web から発注された約定 |
| `BMT5_DEAL_REASON_EXPERT` | 3 | expert によって発注された約定 |
| `BMT5_DEAL_REASON_SL` | 4 | Stop Loss による約定 |
| `BMT5_DEAL_REASON_TP` | 5 | Take Profit による約定 |
| `BMT5_DEAL_REASON_SO` | 6 | Stop Out による約定 |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | ロールオーバーによる約定 |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | 変動証拠金による約定 |
| `BMT5_DEAL_REASON_SPLIT` | 9 | 株式分割による約定 |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | コーポレートアクションによる約定 |

**使い方:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 約定の理由を確認する
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss の約定: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA の約定: {item.history_deal.ticket}")
```

---

## 🧩 メモとヒント

* **サーバー時刻:** `from_dt` と `to_dt` パラメータは、UTC ではなくサーバー時刻を使用します。
* **ページネーション:** 大きなデータセットには `page_number` と `items_per_page` を使用します。すべての結果を取得するには `items_per_page=0` を設定します。
* **総数:** `arrayTotal` フィールドは、全ページにわたるレコードの総数を示します。
* **自動再接続:** 一時的な gRPC エラーに対する保護が組み込まれています。
* **接続が必要:** 先に `connect_by_host_port()` または `connect_by_server_name()` を呼び出してください。
* **スレッドセーフティ:** 複数の asyncio タスクから同時に呼び出しても安全です。
* **UUID の扱い:** ターミナルインスタンスの UUID は、指定されない場合サーバーによって自動生成されます。
  明示的に制御したい場合（例: ストリーミングのシナリオ）は、コンストラクタに `id_=uuid4()` を渡してください。

---

## 🔗 使用例

### 1) 直近 7 日間の履歴を取得する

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
        # 直近 7 日間
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"レコードの総数: {data.arrayTotal}")
        print(f"返されたレコード: {len(data.history_data)} 件")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"約定 #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ページネーションで履歴を取得する

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """ページネーションを使ってすべての履歴レコードを取得する"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] ページ {page + 1}: {len(data.history_data)} 件のレコード")

        all_records.extend(data.history_data)

        # すべてのレコードを取得したか確認する
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] 取得したレコードの総数: {len(all_records)}")
    return all_records

# 使い方:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) 期間の合計利益を計算する

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """時間範囲の合計利益を計算する"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # すべて取得する
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"合計利益（{from_dt.date()} 〜 {to_dt.date()}）: ${total_profit:+.2f}")
    return total_profit

# 使い方:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) 今日のトレード履歴を取得する

```python
async def get_today_history(account: MT5Account):
    """今日のすべてのトレードを取得する"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\n今日のトレード活動:")
    print(f"レコードの総数: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# 使い方:
await get_today_history(account)
```

### 5) 履歴を CSV にエクスポートする

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """注文履歴を CSV ファイルにエクスポートする"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] {data.arrayTotal} 件のレコードを {filename} にエクスポートしました")

# 使い方:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) 勝ちトレードと負けトレードを取得する

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """勝ちトレードと負けトレードを分析する"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nトレード統計:")
    print(f"  合計トレード数: {total_trades}")
    print(f"  勝ち: {wins} ({win_rate:.1f}%)")
    print(f"  負け: {losses}")
    print(f"  勝ちの利益: ${total_win_profit:.2f}")
    print(f"  負けの利益: ${total_loss_profit:.2f}")
    print(f"  純利益: ${result['net_profit']:+.2f}")

    return result

# 使い方:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## よくあるパターン

### 特定のシンボルの履歴を取得する

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """シンボルで履歴をフィルタリングする"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### 日次の利益を計算する

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """日ごとの利益を計算する"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 関連項目

* [positions_history](./positions_history.md) - 過去のクローズ済みポジションを取得する
* [opened_orders](./opened_orders.md) - 現在オープン中の注文を取得する
* [positions_total](./positions_total.md) - オープンポジションの件数を取得する
