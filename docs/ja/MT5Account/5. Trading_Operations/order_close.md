# ポジションまたは注文をクローズする

> **リクエスト:** 成行ポジションをクローズするか、保留中注文を削除します。

**API 情報:**

* **Python API:** `MT5Account.order_close(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.TradingHelper`
* **Proto 定義:** `OrderClose`（`mt5-term-api-trading-helper.proto` で定義）
* **このメソッドの enum:** 1 個の enum、3 個の定数（出力 1）

### RPC

* **サービス:** `mt5_term_api.TradingHelper`
* **メソッド:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **低レベルクライアント（生成済み）:** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 要点のみ

* **これは何か。** 成行ポジションをクローズするか、保留中注文を削除します。
* **なぜ必要か。** ポジションを決済するか、保留中注文をキャンセルします。
* **部分決済。** 部分的にクローズするには volume をポジションの数量より小さく設定し、すべてクローズするには 0 を設定します。

---

## 🎯 目的

次のために使用します:

* 成行ポジションを完全または部分的にクローズする
* 保留中注文を削除する
* 損失ポジションを素早く決済する
* 利益ポジションで利益を確定する
* 未約定の保留中注文をキャンセルする


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        成行注文または保留中注文を非同期にクローズする。

        Returns:
            OrderCloseData: クローズの結果とリターンコード。
        """
```

**リクエストメッセージ:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 入力

| パラメータ           | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | クローズのリクエスト（上記のフィールド参照）  |
| `deadline`           | `Optional[datetime]`           | 操作の期限（任意）                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | リクエストをキャンセルするための event（任意）|

---

## ⬆️ 出力

`OrderCloseData` オブジェクトを返します。

**OrderCloseData のフィールド:**

| フィールド                    | 型        | 説明                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | リターンコード（10009 = 成功）       |
| `returned_string_code`        | `string`  | 文字列のリターンコード               |
| `returned_code_description`   | `string`  | リターンコードの説明                 |
| `close_mode`                  | `int32`   | 使用されたクローズモード             |

---

## 🧱 関連する enum（proto より）

### `MRPC_ORDER_CLOSE_MODE`

`OrderCloseData` でクローズモードを示すために使用されます。

| 定数名                             | 値    | 説明                                 |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | ポジションの完全クローズ             |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | ポジションの部分クローズ             |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | 保留中注文の削除                     |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum の値にアクセスする
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**[OrderClose - 仕組み](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続機能があり、一時的な gRPC エラーに対する保護が組み込まれています。
* **リターンコード:** 成功を確認するために、必ず `returned_code == 10009` を確認してください。
* **すべてクローズ:** ポジション全体をクローズするには `volume = 0` を設定します。
* **部分クローズ:** 部分的にクローズするには `volume` を特定の量に設定します。
* **slippage:** 価格の動きを許容するため、成行ポジションには適切な slippage を設定してください。
* **保留中注文:** 保留中注文をクローズするとき、slippage は無視されます。
* **ticket 番号:** **ポジション** をクローズするにはポジションの ticket（`opened_orders().position_infos`）を、**保留中注文** を削除するには注文の ticket（`opened_orders().opened_orders`）を使用します。`order_send` の `deal` ではありません。

---

## 🔗 使用例

### 1) ポジション全体をクローズする

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # ticket 123456 のポジションをクローズする
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = すべてクローズ
            slippage=20  # 最大 20 points の slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ポジションをクローズしました！")
            print(f"  モード: {result.close_mode}")
        else:
            print(f"[FAILED] コード: {result.returned_code}")
            print(f"  説明: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) すべてのオープンポジションをクローズする

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # すべてのオープンポジションを取得する
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # 各ポジションをクローズする
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # すべてクローズ
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] ポジション #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] ポジション #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] クローズ: {closed_count}, 失敗: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) ポジションの部分クローズ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # 0.10 lot ポジションの半分をクローズする
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # 0.05 lots をクローズ
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 部分クローズを実行しました！")
            print(f"  クローズした数量: 0.05 lots")
            print(f"  残り: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) 保留中注文を削除する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # 保留中注文を削除する
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # 保留中注文では slippage は使用されない
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 保留中注文を削除しました！")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) シンボルごとにポジションをクローズする

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # すべてのオープンポジションを取得する
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # 特定のシンボルのポジションをクローズする
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] {symbol} ポジション #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] クローズ: {len(closed)}, 失敗: {len(failed)}")

    finally:
        await account.channel.close()

# すべての EURUSD ポジションをクローズする
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) リトライとエラーハンドリング付きでクローズする

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # クローズを（再）送信する前に、ポジションがまだオープンしているか確認する
            # （すでにクローズ済み、または古い ticket への対策）。
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] ポジション #{ticket} はもうオープンしていません。クローズするものはありません。")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # リトライでは高めの slippage を許容する
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] {attempt} 回目の試行でポジションをクローズしました！")
                    return True
                else:
                    print(f"[FAILED] コード: {result.returned_code}")
                    print(f"  説明: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  1 秒後にリトライします...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[断念] {max_retries} 回試行してもポジションをクローズできませんでした")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 関連項目

* [OrderSend](./order_send.md) - ポジションを開く
* [OrderModify](./order_modify.md) - ポジション/注文を変更する
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - オープンポジションを取得する
