# 注文またはポジションを変更する

> **リクエスト:** 注文/ポジションの Stop Loss、Take Profit、価格、有効期限を変更します。

**API 情報:**

* **Python API:** `MT5Account.order_modify(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.TradingHelper`
* **Proto 定義:** `OrderModify`（`mt5-term-api-trading-helper.proto` で定義）
* **このメソッドの enum:** 1 個の enum、4 個の定数（入力 1）

### RPC

* **サービス:** `mt5_term_api.TradingHelper`
* **メソッド:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **低レベルクライアント（生成済み）:** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 要点のみ

* **これは何か。** 既存の注文/ポジションの SL/TP、価格、有効期限を変更します。
* **なぜ必要か。** リスク管理のレベルや保留中注文のパラメータを調整できます。
* **ゼロに設定する。** SL または TP を削除するには 0 を使用します。

---

## 🎯 目的

次のために使用します:

* Stop Loss のレベルを追加または変更する
* Take Profit のレベルを追加または変更する
* 保留中注文の価格を変更する
* 注文の有効期限を更新する
* トレーリングストップを調整する
* SL/TP を削除する（0 に設定）


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        既存の注文またはポジションを非同期に変更する。

        Returns:
            OrderModifyData: 更新された注文/約定の情報を含むレスポンス。
        """
```

**リクエストメッセージ:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 入力

| パラメータ           | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | 変更のリクエスト（上記のフィールド参照）      |
| `deadline`           | `Optional[datetime]`           | 操作の期限（任意）                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | リクエストをキャンセルするための event（任意）|

---

## ⬆️ 出力

`OrderModifyData` オブジェクトを返します。

**OrderModifyData のフィールド:**

| フィールド                    | 型        | 説明                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | リターンコード（10009 = 成功）       |
| `returned_string_code`        | `string`  | 文字列のリターンコード               |
| `returned_code_description`   | `string`  | リターンコードの説明                 |
| `deal`                        | `uint64`  | 約定の ticket（実行された場合）      |
| `order`                       | `uint64`  | 注文の ticket                        |
| `volume`                      | `double`  | 数量                                 |
| `price`                       | `double`  | 執行価格                             |
| `bid`                         | `double`  | 現在の bid 価格                      |
| `ask`                         | `double`  | 現在の ask 価格                      |
| `comment`                     | `string`  | ブローカーのコメント                 |
| `request_id`                  | `uint64`  | リクエスト ID                        |
| `ret_code_external`           | `uint32`  | 外部のリターンコード                 |

---

## 🧱 関連する enum（proto より）

### `TMT5_ENUM_ORDER_TYPE_TIME`

`OrderModifyRequest` で有効期限のタイプを指定するために使用されます。

| 定数名                          | 値    | 説明                                 |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | 当日のトレード日まで有効             |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | 指定日まで有効                       |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | 指定日まで有効                       |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum の値にアクセスする
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**[OrderModify - 仕組み](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続機能があり、一時的な gRPC エラーに対する保護が組み込まれています。
* **ゼロで削除:** `stop_loss=0` または `take_profit=0` を設定して削除します。
* **レベルを維持する:** 0 はレベルを削除するため、一方を変更して他方を維持するには、維持したい方の現在の値を再送信してください（`opened_orders().position_infos` から読み取ります）。
* **tickets:** ポジションにはポジションの ticket を、保留中注文には注文の ticket を使用します。`order_send` の `deal` は、それ自体ではポジションの ticket ではありません。
* **保留中注文:** 保留中注文の価格と有効期限を変更できます。
* **成行ポジション:** 成行ポジションについては SL/TP のみ変更できます。
* **最小距離:** ブローカーは SL/TP について現在価格からの最小距離を強制します。
* **freeze level:** 市場価格に近すぎる注文は変更できません（ブローカーの設定）。

---

## 🔗 使用例

### 1) ポジションに Stop Loss を追加する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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
        # 現在価格を取得する
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # 現在価格より 50 pips 下に SL を設定する
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # ポジションを変更して SL を追加する
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 は TP を削除する（維持するには現在の値を渡す）
            price=0         # 成行ポジションでは使用しない
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss を {sl_price:.5f} に追加しました")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) SL と TP の両方を変更する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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
        # 現在価格を取得する
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips の SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips の TP（2:1 の R:R）

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP を変更しました！")
        print(f"  新しい SL: {new_sl:.5f}")
        print(f"  新しい TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Stop Loss を削除する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # SL を 0 に設定して削除する
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # SL を削除
            take_profit=0,   # 0 は TP を削除する（維持するには現在の値を渡す）
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss を削除しました！")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) 保留中注文の価格を変更する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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
        # 現在価格を取得する
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # 新しい BUY LIMIT 価格（現在価格より 15 pips 下）
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # 保留中注文の ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # 新しいエントリー価格
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] 保留中注文の価格を {new_price:.5f} に更新しました")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) トレーリングストップの実装

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # 現在価格を取得する
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # 新しい SL を計算する
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # 新しい SL がより高い場合のみ更新する（BUY の場合）
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL を {new_sl:.5f} に更新しました")
                last_sl = new_sl

            await asyncio.sleep(1)  # 1 秒ごとに確認

    except KeyboardInterrupt:
        print("\nトレーリングストップを停止しました")

    finally:
        await account.channel.close()

# 価格の 30 pips 後ろにストップをトレールする
asyncio.run(trailing_stop(123456, 30))
```

### 6) ブレークイーブンの Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # ポジションの詳細を取得する
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] ポジション #{ticket} が見つかりません")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # pips 単位の利益はポジションの方向に依存する
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # SL をブレークイーブンに移動する
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # SL をエントリー価格に設定
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL をエントリー価格 {entry_price:.5f} に移動しました")
            print(f"  現在の利益: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] 利益 {profit_pips:.1f} pips < トリガー {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# 利益が 20 pips に達したらブレークイーブンに移動する
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 関連項目

* [OrderSend](./order_send.md) - ポジションを開く
* [OrderClose](./order_close.md) - ポジションをクローズする
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ポジションの詳細を取得する
