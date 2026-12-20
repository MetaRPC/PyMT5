# オープン中の注文とポジションの ticket ID を取得する

> **リクエスト:** 現在オープン中のすべての注文とポジションの ticket ID（完全な詳細の軽量な代替手段）。

**API 情報:**

* **低レベル API:** `MT5Account.opened_orders_tickets(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.AccountHelper`
* **Proto 定義:** `OpenedOrdersTickets`（`mt5-term-api-account-helper.proto` で定義）

### RPC

* **サービス:** `mt5_term_api.AccountHelper`
* **メソッド:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **低レベルクライアント（生成済み）:** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 要点のみ

* **これは何か。** 完全な詳細なしで、オープン中の注文とポジションの ticket ID のみを取得します。
* **なぜ必要か。** どの注文/ポジションが存在するかを軽量にチェックできます。`opened_orders()` より効率的です。
* **いつ使うか。** ticket ID のみが必要なときに使用します。完全な詳細には `opened_orders()` を使用します。

---

## 🎯 目的

ticket ID のみを取得するために使用します:

* 現在どの注文/ポジションがオープンしているかを確認する
* 後続のクエリのために ticket ID を追跡する
* 新規/クローズされた注文を効率的に監視する
* 完全な `opened_orders()` より軽量なペイロード
* 完全な詳細を取得する前の素早い存在チェック

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**-> [opened_orders_tickets - 仕組み](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## メソッドシグネチャ

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**リクエストメッセージ:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**レスポンスメッセージ:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 入力

| パラメータ    | 型                      | 説明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime`（任意）      | gRPC 呼び出しの期限（UTC datetime）                    |
| `cancellation_event` | `asyncio.Event`（任意） | 操作をキャンセルするための event                 |

**追加のパラメータはありません** - このメソッドは ticket ID のみを返します。

**deadline のオプション:**

```python
from datetime import datetime, timedelta, timezone

# deadline を指定
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# deadline なし
data = await account.opened_orders_tickets()
```

---

## ⬆️ 出力 - `OpenedOrdersTicketsData`

| フィールド                  | 型                  | Python の型    | 説明                                             |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | 保留中の注文の ticket ID のリスト                |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | オープンポジションの ticket ID のリスト          |

**戻り値:** このメソッドは、両方のリストを属性としてアクセスできる `OpenedOrdersTicketsData` オブジェクトを返します。

---

## 🧱 関連する enum（proto より）

このメソッドで使用する enum はありません。

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、一時的な gRPC エラーに対する保護が組み込まれています。
* **軽量:** ticket ID のみが返されます。`opened_orders()` よりはるかに小さいペイロードです。
* **2 つの別々のリスト:** 注文の tickets とポジションの tickets は別々のリストにあります。
* **接続が必要:** 先に `connect_by_host_port()` または `connect_by_server_name()` を呼び出す必要があります。
* **スレッドセーフティ:** 複数の asyncio タスクから同時に呼び出しても安全です。
* **UUID の扱い:** ターミナルインスタンスの UUID は、指定されない場合サーバーによって自動生成されます。明示的に制御したい場合（例: ストリーミングのシナリオ）は、コンストラクタに `id_=uuid4()` を渡してください。

---

## 🔗 使用例

### 1) すべての ticket ID を取得する

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"注文の tickets: {data.opened_orders_tickets}")
        print(f"ポジションの tickets: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ticket が存在するか確認する

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """ticket ID がオープン中の注文/ポジションに存在するか確認する"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] ticket #{ticket} が見つかりました")
    else:
        print(f"[INFO] ticket #{ticket} は見つかりませんでした")

    return exists

# 使い方:
if await ticket_exists(account, 123456):
    print("注文/ポジションはまだオープンしています")
```

### 3) ticket の変化を監視する

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """ticket ID の変化を監視する"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] 新しい ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] クローズされた ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 使い方:
# await monitor_tickets(account, interval=5.0)
```

### 4) すべての tickets をまとめて取得する

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """すべての注文とポジションの tickets をまとめて取得する"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] tickets の合計: {len(all_tickets)}")
    return all_tickets

# 使い方:
tickets = await get_all_tickets(account)
print(f"すべての tickets: {tickets}")
```

### 5) 前回のスナップショットと比較する

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """現在の tickets を前回のスナップショットと比較する"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] 新しい注文: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] クローズされた注文: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] 新しいポジション: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] クローズされたポジション: {result['closed_positions']}")

    return result

# 使い方:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## よくあるパターン

### 素早い件数チェック

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """注文とポジションの件数を取得する"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### ticket の集合演算

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """比較しやすいように ticket ID を集合として取得する"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 関連項目

* [opened_orders](./opened_orders.md) - 注文とポジションの完全な詳細を取得する
* [positions_total](./positions_total.md) - 件数のみを取得する（さらに軽量）
* [positions_history](./positions_history.md) - 過去のクローズ済みポジションを取得する
