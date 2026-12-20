# 成行注文または待機注文の送信

> **リクエスト:** 成行注文または待機注文を取引サーバーに送信します。

**API 情報:**

* **Python API:** `MT5Account.order_send(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.TradingHelper`
* **Proto 定義:** `OrderSend`（`mt5-term-api-trading-helper.proto` で定義）
* **このメソッドの enum:** 2 個の enum、13 個の定数（入力 2 個）

### RPC

* **サービス:** `mt5_term_api.TradingHelper`
* **メソッド:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **低レベルクライアント（生成）:** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 要点だけ

* **これは何か。** 成行注文または待機注文を MT5 取引サーバーに送信します。
* **なぜ必要か。** ポジションを建て、待機注文を出すための主要メソッドです。
* **成功コード。** リターンコード 10009 は成功を意味します。

---

## 🎯 目的

次の用途に使います:

* 成行ポジションを建てる（BUY または SELL）
* 待機注文を出す（LIMIT、STOP、STOP_LIMIT）
* Stop Loss と Take Profit のレベルを設定
* 注文の満了を指定
* 注文コメントと magic number を追加

---

## 📚 チュートリアル

例を交えた行ごとの詳細な説明は、以下を参照してください:
**[OrderSend - 仕組み](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        成行注文または待機注文を取引サーバーに非同期で送信します。

        Returns:
            OrderSendData: 約定/注文の確認データを含むレスポンス。
        """
```

**リクエストメッセージ:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 入力

| パラメータ           | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | 注文リクエスト（上記フィールド参照）            |
| `deadline`           | `Optional[datetime]`           | 操作の期限（任意）                             |
| `cancellation_event` | `Optional[asyncio.Event]`      | リクエストをキャンセルするための event（任意）  |

---

## ⬆️ 出力

`OrderSendData` オブジェクトを返します。

**OrderSendData のフィールド:**

| フィールド                     | 型        | 説明                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | リターンコード（10009 = 成功）        |
| `deal`                        | `uint32`  | 約定チケット（成行注文用）            |
| `order`                       | `uint32`  | 注文チケット（待機注文用）            |
| `volume`                      | `double`  | 約定したボリューム                    |
| `price`                       | `double`  | 約定価格                             |
| `bid`                         | `double`  | 現在の Bid 価格                       |
| `ask`                         | `double`  | 現在の Ask 価格                       |
| `comment`                     | `string`  | ブローカーのコメント                  |
| `request_id`                  | `uint32`  | リクエスト ID                        |
| `ret_code_external`           | `uint64`  | 外部リターンコード                    |
| `returned_string_code`        | `string`  | 文字列のリターンコード                |
| `returned_code_description`   | `string`  | リターンコードの説明                  |

---

## 🧱 関連する enum（proto 由来）

### `TMT5_ENUM_ORDER_TYPE`

`OrderSendRequest` で注文タイプを指定するために使用します。

| 定数名                            | 値    | 説明                                 |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | 成行買い注文                         |
| `TMT5_ORDER_TYPE_SELL`            | 1     | 成行売り注文                         |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Buy Limit 待機注文                   |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Sell Limit 待機注文                  |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Buy Stop 待機注文                    |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Sell Stop 待機注文                   |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Buy Stop Limit 待機注文              |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Sell Stop Limit 待機注文             |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | 反対ポジションによる Close By        |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum 値へのアクセス
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

`OrderSendRequest` で注文の有効期間を指定するために使用します。

| 定数名                          | 値    | 説明                                 |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | キャンセルされるまで有効              |
| `TMT5_ORDER_TIME_DAY`           | 1     | 当日の取引終了まで有効                |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | 指定日時まで有効                     |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | 指定日まで有効                       |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum 値へのアクセス
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続で、一時的な gRPC エラーに対する保護が組み込まれています。
* **リターンコード:** 成功を確認するには常に `returned_code == 10009` をチェックします。
* **成行と待機:** 成行注文には operation 0（BUY）または 1（SELL）を、待機注文にはその他のコードを使います。
* **Slippage:** 価格変動を許容するため、成行注文には適切な slippage を設定します。
* **ボリューム:** ボリュームは lots 単位で指定します（例: 0.01 = 1 マイクロ lot）。
* **SL/TP:** 注文時に設定することも、後で変更することもできます。
* **Magic number:** EA からの注文を識別するには `expert_id` を使います。
* **結果（deal/order）:** `order_send` は `deal`（約定 ID）と `order`（待機注文のチケット）を返します。結果として生じた **ポジション** を変更または決済するには、`deal` をポジションチケットとして使わないでください: チケットは `opened_orders().position_infos` から取得します。
* **検証:** 送信前に `order_check` を使って注文を検証します。

---

## 🔗 使用例

### 1) 成行 BUY 注文を送信

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # 成行 BUY 注文のリクエストを作成
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots（1 マイクロ lot）
            price=0,      # 成行注文は 0
            slippage=20,  # 最大 slippage 20 points
            stop_loss=0,  # SL なし
            take_profit=0,  # TP なし
            comment="Market BUY",
            expert_id=12345
        )

        # 注文を送信
        result = await account.order_send(request)

        # 結果を確認
        if result.returned_code == 10009:
            print(f"[SUCCESS] 注文が約定しました！")
            print(f"  約定: #{result.deal}")
            print(f"  ボリューム: {result.volume}")
            print(f"  価格: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] コード: {result.returned_code}")
            print(f"  説明: {result.returned_code_description}")
            print(f"  コメント: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) SL/TP 付きの成行注文を送信

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # まず現在価格を取得
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # SL/TP のレベルを計算（50 pips）
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips 下
        tp_price = current_ask + (50 * pip_size)  # 50 pips 上

        # SL/TP 付きの BUY 注文を作成
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 注文（SL/TP 付き）が約定しました！")
            print(f"  エントリー: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) 待機 BUY LIMIT 注文を出す

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # 現在価格を取得
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # 現在価格より 20 pips 下に BUY LIMIT を出す
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # BUY LIMIT 注文を作成
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # 待機注文では使用しない
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT 注文を出しました！")
            print(f"  注文: #{result.order}")
            print(f"  価格: {limit_price:.5f}")
            print(f"  現在価格: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) 満了付きの BUY STOP 注文を出す

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # 現在価格を取得
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # 現在価格より 20 pips 上に BUY STOP を出す
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # 満了を現在から1時間後に設定
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # BUY STOP 注文を作成
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY STOP 注文を出しました！")
            print(f"  注文: #{result.order}")
            print(f"  価格: {stop_price:.5f}")
            print(f"  満了: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) エラー処理付きの複数注文

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: 約定 #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] 成功: {successful}, 失敗: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) リトライロジック付きの注文

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # 秒

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] 試行 {attempt} 回目で注文が約定しました！")
                print(f"  約定: #{result.deal}")
                print(f"  価格: {result.price}")
                break
            else:
                print(f"[FAILED] コード: {result.returned_code}")
                print(f"  説明: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  {retry_delay} 秒後にリトライします...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  最大リトライ回数に達しました。中止します。")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 関連項目

* [OrderCheck](./order_check.md) - 送信前に注文を検証
* [OrderModify](./order_modify.md) - 既存の注文を変更
* [OrderClose](./order_close.md) - ポジションを決済
* [OrderCalcMargin](./order_calc_margin.md) - 必要証拠金を計算
* [OrderCalcProfit](./order_calc_profit.md) - 潜在的な損益を計算
