# 注文の有効性を確認する

> **リクエスト:** 現在の市場状況のもとでトレードリクエストが実行可能かを検証します。

**API 情報:**

* **Python API:** `MT5Account.order_check(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.TradeFunctions`
* **Proto 定義:** `OrderCheck`（`mt5-term-api-trade-functions.proto` で定義）
* **このメソッドの enum:** 4 個の enum、23 個の定数（入力 4）

### RPC

* **サービス:** `mt5_term_api.TradeFunctions`
* **メソッド:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **低レベルクライアント（生成済み）:** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 要点のみ

* **これは何か。** 実行前にトレードリクエストを検証します。
* **なぜ必要か。** 口座に十分な証拠金があるか確認し、注文パラメータを検証できます。
* **送信前に使う。** 拒否を避けるため、注文は送信前に必ず確認してください。

---

## 🎯 目的

次のために使用します:

* ポジションを開く前に十分な証拠金を確認する
* 注文パラメータ（価格、数量、SL/TP）を検証する
* ブローカーの制限を確認する
* 必要証拠金を計算する
* 残高/equity の変化を見積もる
* 拒否される注文を防ぐ


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        トレードリクエストが正常に実行できるかを確認する。

        Returns:
            OrderCheckData: トレードリクエスト確認の結果。
        """
```

**リクエストメッセージ:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 入力

| パラメータ           | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | 検証するトレードリクエスト                    |
| `deadline`           | `Optional[datetime]`           | 操作の期限（任意）                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | リクエストをキャンセルするための event（任意）|

---

## ⬆️ 出力

検証結果を含む `OrderCheckData` オブジェクトを返します。

**OrderCheckData のフィールド:**

| フィールド               | 型                            | 説明                                 |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | 検証結果の構造                       |

**MrpcMqlTradeCheckResult のフィールド:**

| フィールド           | 型        | 説明                                 |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | リターンコード（0 = 成功）           |
| `balance_after_deal` | `double`  | 注文実行後の残高                     |
| `equity_after_deal`  | `double`  | 注文実行後の equity                  |
| `profit`             | `double`  | 推定損益                             |
| `margin`             | `double`  | 必要証拠金                           |
| `free_margin`        | `double`  | 注文後の余剰証拠金                   |
| `margin_level`       | `double`  | 証拠金維持率（パーセント）           |
| `comment`            | `string`  | コメントまたはエラーの説明           |

---

## 🧱 関連する enum（proto より）

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

`MrpcMqlTradeRequest` でトレード操作のタイプを指定するために使用されます。

| 定数名                  | 値    | 説明                                 |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | 成行注文を発注する                   |
| `TRADE_ACTION_PENDING`  | 1     | 保留中注文を発注する                 |
| `TRADE_ACTION_SLTP`     | 2     | SL/TP を変更する                     |
| `TRADE_ACTION_MODIFY`   | 3     | 注文を変更する                       |
| `TRADE_ACTION_REMOVE`   | 4     | 注文を削除する                       |
| `TRADE_ACTION_CLOSE_BY` | 5     | 反対ポジションでクローズ             |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum の値にアクセスする
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

`MrpcMqlTradeRequest` で注文タイプを指定するために使用されます。

| 定数名                         | 値    | 説明                                 |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | 成行 buy 注文                        |
| `ORDER_TYPE_TF_SELL`           | 1     | 成行 sell 注文                       |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Buy limit 保留中注文                 |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Sell limit 保留中注文                |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Buy stop 保留中注文                  |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Sell stop 保留中注文                 |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Buy stop limit 保留中注文            |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Sell stop limit 保留中注文           |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | 反対ポジションでクローズ             |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum の値にアクセスする
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

`MrpcMqlTradeRequest` で注文の filling モードを指定するために使用されます。

| 定数名                  | 値    | 説明                                 |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | 利用可能な数量を執行し、残りをシステムに残す                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum の値にアクセスする
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

`MrpcMqlTradeRequest` で注文の有効期間を指定するために使用されます。

| 定数名                     | 値    | 説明                                 |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `ORDER_TIME_DAY`           | 1     | 当日のトレード日まで有効             |
| `ORDER_TIME_SPECIFIED`     | 2     | 指定日時まで有効                     |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | 指定日まで有効                       |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum の値にアクセスする
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**[OrderCheck - 仕組み](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続機能があり、一時的な gRPC エラーに対する保護が組み込まれています。
* **実行しない:** このメソッドは注文を実行せず、検証のみを行います。
* **ネストされた構造:** リクエストは `MrpcMqlTradeRequest` を含む `OrderCheckRequest` を使用します。
* **証拠金チェック:** 必要証拠金と注文後の余剰証拠金を返します。
* **リターンコード:** `returned_code` フィールドを確認してください（0 = 成功）。
* **ベストプラクティス:** 特に大きな数量の場合、送信前に必ず確認してください。
* **実行を保証するものではない:** 確認が成功しても約定は保証されません。市場状況（価格、spread、証拠金）は `order_send` の前に変わる可能性があります。

---

## 🔗 使用例

### 1) 基本的な注文の検証

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # 注文確認のリクエストを作成する
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # 注文の有効性を確認する
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = 有効
            print(f"[VALID] 注文は実行可能です！")
            print(f"  必要証拠金: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  実行後の余剰証拠金: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  実行後の残高: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] 注文は実行できません！")
            print(f"  コード: {result.mql_trade_check_result.returned_code}")
            print(f"  コメント: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) 確認して送信するパターン

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # 注文確認のリクエストを作成する
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # まず、注文を確認する
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] 注文は有効です")
            print(f"  証拠金: ${check_result.mql_trade_check_result.margin:.2f}")

            # 次に、成行注文として注文を送信する。
            # OrderSendRequest はフラット（mql_trade_request なし）で、trading_helper にある。
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] 注文が実行されました！")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Price: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] 注文を送信できません")
            print(f"  理由: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) 複数の数量を確認する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("EURUSD BUY の数量を確認中:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"証拠金: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"余剰: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) 最大数量を見つける

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # 最大数量を二分探索する
        current = 0.01

        while current <= 10.0:  # 最大 10 lots まで確認する
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] 最大数量: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) 証拠金使用率の計算

> **注意:** 必要証拠金はトレードの最大損失ではありません。これは **証拠金使用率** を測るものであり、リスクではありません。実際のリスク（SL までの損失）には `order_calc_profit` を使用してください。

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # 現在の残高を取得する
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # 注文を確認する
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  数量: {volume:.2f} lots")
            print(f"  現在の残高: ${current_balance:,.2f}")
            print(f"  必要証拠金: ${margin_required:,.2f}")
            print(f"  証拠金使用率: 残高の {margin_use_percent:.2f}%")
            print(f"  実行後の余剰証拠金: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) 自動トレードの前に注文を検証する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """実行前に注文を検証する"""

        # 注文を確認する
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # 余剰証拠金のしきい値を確認する（例: 最低 30%）
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': '余剰証拠金が不足しています（< 30%）'
            }

        # 注文を実行する。OrderSendRequest はフラット（mql_trade_request なし）で
        # trading_helper にある。検証済みのフィールドをマッピングする（TF と TMT5 の注文
        # タイプは同じ数値を共有するため、order_type -> operation は安全）。
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # trade request を作成する
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal: #{result['deal']}, Price: {result['price']}")
        else:
            print(f"[FAILED] ステージ: {result['stage']}, エラー: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 関連項目

* [OrderSend](./order_send.md) - 検証後に注文を送信する
* [OrderCalcMargin](./order_calc_margin.md) - 証拠金のみを計算する
* [OrderCalcProfit](./order_calc_profit.md) - 潜在的な損益を計算する
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 口座の残高/証拠金を取得する
