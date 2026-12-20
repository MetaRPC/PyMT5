# 過去のクローズ済みポジションを取得する

> **リクエスト:** 時間範囲内の過去のクローズ済みポジションを、ソートとページネーション対応で取得します。

**API 情報:**

* **低レベル API:** `MT5Account.positions_history(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.AccountHelper`
* **Proto 定義:** `PositionsHistory`（`mt5-term-api-account-helper.proto` で定義）
* **このメソッドの enum:** 2 個の enum、合計 13 個の定数（入力 1、出力 1）

### RPC

* **サービス:** `mt5_term_api.AccountHelper`
* **メソッド:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **低レベルクライアント（生成済み）:** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 要点のみ

* **これは何か。** オープン時刻の範囲でフィルタリングした、過去のクローズ済みポジションを取得します。
* **なぜ必要か。** トレードのパフォーマンスを分析し、クローズ済みポジションの統計を計算できます。
* **いつ使うか。** クローズ済みポジションにはこれを使用します。注文/約定の履歴には `order_history()` を使用します。

---

## 🎯 目的

過去のクローズ済みポジションを取得するために使用します:

* 日付範囲内のクローズ済みポジションを取得する
* ポジションのパフォーマンスを分析する
* ポジションごとの損益を計算する
* クローズ済みのトレードを確認する
* オープン時刻でフィルタリングする
* 大きなデータセット向けのページネーション対応

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**-> [positions_history - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## メソッドシグネチャ

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**リクエストメッセージ:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**レスポンスメッセージ:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 入力

| パラメータ      | 型                                          | 説明                                                 |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`（enum、必須） | ポジションのソートモード                     |
| `open_from`     | `datetime`（任意）                          | オープン時刻フィルタの開始（UTC）                    |
| `open_to`       | `datetime`（任意）                          | オープン時刻フィルタの終了（UTC）                    |
| `page`          | `int`（任意）                               | ページネーションのページ番号（デフォルト 0）         |
| `size`          | `int`（任意）                               | 1 ページあたりの項目数（デフォルト 0 = すべて）      |
| `deadline`      | `datetime`（任意）                          | gRPC 呼び出しの期限（UTC datetime）                  |
| `cancellation_event` | `asyncio.Event`（任意）                | 操作をキャンセルするための event                     |

**使い方:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 直近 7 日間にオープンされたポジションを取得する
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ 出力 - `PositionsHistoryData`

| フィールド          | 型                             | Python の型                  | 説明                                     |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | 過去のポジションレコードのリスト         |
| `total_count`       | `int32`                        | `int`                        | 全ページにわたる一致ポジションの総数     |
| `next_page_token`   | `string`                       | `str`                        | 次ページのカーソル（最後の場合は空）     |

**各 PositionHistoryInfo の内容:**

| フィールド         | 型                 | 説明                                                 |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | 結果セット内のインデックス                           |
| `position_ticket`  | `uint64`           | ポジションの ticket ID                               |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | 注文タイプ（BUY、SELL など）          |
| `open_time`        | `Timestamp`        | ポジションのオープン時刻（サーバー時刻）             |
| `open_time_utc`    | `Timestamp`        | ポジションのオープン時刻（UTC）                      |
| `close_time`       | `Timestamp`        | ポジションのクローズ時刻（サーバー時刻）             |
| `close_time_utc`   | `Timestamp`        | ポジションのクローズ時刻（UTC）                      |
| `volume`           | `double`           | ポジションの数量（lots）                             |
| `open_price`       | `double`           | オープン価格                                         |
| `close_price`      | `double`           | クローズ価格                                         |
| `stop_loss`        | `double`           | stop loss のレベル                                   |
| `take_profit`      | `double`           | take profit のレベル                                 |
| `market_value`     | `double`           | 市場価値                                             |
| `commission`       | `double`           | 請求された手数料                                     |
| `fee`              | `double`           | 追加手数料                                           |
| `profit`           | `double`           | ポジションの損益                                     |
| `swap`             | `double`           | swap（ロールオーバー）                               |
| `comment`          | `string`           | コメント                                             |
| `symbol`           | `string`           | シンボル名                                           |
| `magic`            | `int64`            | magic number（EA 識別子）                            |

---

## 🧱 関連する enum（proto より）

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto` で定義。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | オープン時刻の昇順でソート |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | オープン時刻の降順でソート |
| `AH_POSITION_TICKET_ASC` | 2 | ticket ID の昇順でソート |
| `AH_POSITION_TICKET_DESC` | 3 | ticket ID の降順でソート |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

`mt5-term-api-account-helper.proto` で定義。`PositionHistoryInfo` で注文タイプを示すために使用されます。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | 成行 Buy 注文 |
| `AH_ORDER_TYPE_SELL` | 1 | 成行 Sell 注文 |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 保留中注文 |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 保留中注文 |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 保留中注文 |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 保留中注文 |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 保留中注文 |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 保留中注文 |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | 反対ポジションでクローズ |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# buy ポジションをフィルタリングする
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy ポジション: {pos.position_ticket}")
```

---

## 🧩 メモとヒント

* **オープン時刻でフィルタリング:** `open_from` と `open_to` は、ポジションがクローズされた時刻ではなく、オープンされた時刻でフィルタリングします。
* **ページネーション:** 大きなデータセットには `page` と `size` を使用します。すべての結果を取得するには `size=0` を設定します。
* **自動再接続:** 一時的な gRPC エラーに対する保護が組み込まれています。
* **接続が必要:** 先に `connect_by_host_port()` または `connect_by_server_name()` を呼び出してください。
* **スレッドセーフティ:** 複数の asyncio タスクから同時に呼び出しても安全です。
* **UUID の扱い:** ターミナルインスタンスの UUID は、指定されない場合サーバーによって自動生成されます。明示的に制御したい場合（例: ストリーミングのシナリオ）は、コンストラクタに `id_=uuid4()` を渡してください。

---

## 🔗 使用例

### 1) 直近 30 日間のクローズ済みポジションを取得する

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
        # 直近 30 日間
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"クローズ済みポジション: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) クローズ済みポジションの合計利益を計算する

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """クローズ済みポジションの合計利益を計算する"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # すべて取得する
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"クローズ済みポジションの統計:")
    print(f"  ポジションの合計: {len(data.history_positions)}")
    print(f"  総利益: ${total_profit:+.2f}")
    print(f"  手数料: ${total_commission:.2f}")
    print(f"  swap: ${total_swap:+.2f}")
    print(f"  純利益: ${net_profit:+.2f}")

    return net_profit

# 使い方:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) 勝率を分析する

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """クローズ済みポジションのパフォーマンスを分析する"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nポジション分析:")
    print(f"  合計: {total}")
    print(f"  勝ち: {wins} ({win_rate:.1f}%)")
    print(f"  負け: {losses}")
    print(f"  平均勝ち: ${avg_win:.2f}")
    print(f"  平均負け: ${avg_loss:.2f}")
    print(f"  プロフィットファクター: {result['profit_factor']:.2f}")

    return result

# 使い方:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) 最良と最悪のポジションを取得する

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """パフォーマンスが最良と最悪のポジションを取得する"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # 利益でソートする
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nベスト {limit} ポジション:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nワースト {limit} ポジション:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# 使い方:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) シンボルでポジションを取得する

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """特定のシンボルのクローズ済みポジションを取得する"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\n{symbol} のクローズ済みポジション: {len(symbol_positions)}")
    print(f"合計利益: ${total_profit:+.2f}")

    return symbol_positions

# 使い方:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) CSV にエクスポートする

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """クローズ済みポジションを CSV にエクスポートする"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)} 件のポジションを {filename} にエクスポートしました")

# 使い方:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## よくあるパターン

### 日次の利益を計算する

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """クローズ済みポジションから日ごとの利益を計算する"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### ページネーションでポジションを取得する

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """ページネーションを使ってすべてのポジションを取得する"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 関連項目

* [order_history](./order_history.md) - 過去の注文と約定を取得する
* [opened_orders](./opened_orders.md) - 現在オープン中のポジションを取得する
* [positions_total](./positions_total.md) - オープンポジションの件数を取得する
