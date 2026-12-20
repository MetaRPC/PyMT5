# 潜在的な損益を計算する

> **リクエスト:** 計画中のトレード操作の潜在的な利益または損失を計算します。

**API 情報:**

* **Python API:** `MT5Account.order_calc_profit(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.TradeFunctions`
* **Proto 定義:** `OrderCalcProfit`（`mt5-term-api-trade-functions.proto` で定義）
* **このメソッドの enum:** 1 個の enum、9 個の定数（入力 1）

### RPC

* **サービス:** `mt5_term_api.TradeFunctions`
* **メソッド:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **低レベルクライアント（生成済み）:** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 要点のみ

* **これは何か。** トレードを実行せずに潜在的な損益を計算します。
* **なぜ必要か。** トレードを計画し、リスク/リワード比を計算し、ポジションサイジングを行えます。
* **口座通貨。** 損益を口座通貨（USD、EUR など）で返します。

---

## 🎯 目的

次のために使用します:

* トレードを開く前に損益を計算する
* リスク/リワード比を決定する
* 出口戦略を計画する
* シンボル間で収益性を比較する
* 異なる lot サイズの pip value を計算する
* ポートフォリオの損益予測

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**[OrderCalcProfit - 仕組み](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        計画中のトレード操作の潜在的な損益を計算する。

        Returns:
            OrderCalcProfitData: 口座通貨での潜在的な損益。
        """
```

**リクエストメッセージ:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 入力

| パラメータ           | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | 利益計算のリクエスト                          |
| `deadline`           | `Optional[datetime]`           | 操作の期限（任意）                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | リクエストをキャンセルするための event（任意）|

**OrderCalcProfitRequest のフィールド:**

| フィールド    | 型                   | 説明                                 |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | 注文タイプ（enum）                   |
| `symbol`      | `string`             | シンボル名（例: "EURUSD"）           |
| `volume`      | `double`             | トレードの数量（lots）               |
| `open_price`  | `double`             | エントリー価格                       |
| `close_price` | `double`             | 決済価格                             |

---

## ⬆️ 出力

`OrderCalcProfitData` オブジェクトを返します。

**OrderCalcProfitData のフィールド:**

| フィールド | 型       | 説明                                          |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | 口座通貨での損益（負の値 = 損失）             |

---

## 🧱 関連する enum（proto より）

### `ENUM_ORDER_TYPE_TF`

`OrderCalcProfitRequest` で注文タイプを指定するために使用されます。

| 定数名                   | 値    | 説明                                 |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | 成行 buy 注文                        |
| `ORDER_TYPE_TF_SELL`        | 1     | 成行 sell 注文                       |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Buy limit 保留中注文                 |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Sell limit 保留中注文                |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Buy stop 保留中注文                  |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Sell stop 保留中注文                 |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Buy stop limit 保留中注文            |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Sell stop limit 保留中注文           |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | 反対ポジションでクローズ             |

**使い方:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum の値にアクセスする
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続機能があり、一時的な gRPC エラーに対する保護が組み込まれています。
* **リターンコード:** 成功は `returned_code == 0` を確認してください（検証メソッドは 10009 ではなく 0 を使用します）。
* **正/負:** 正の利益 = 利得、負の利益 = 損失。
* **口座通貨:** 結果は常に口座通貨（USD、EUR など）です。
* **spread は含まない:** これは理論上の利益を計算します。実際の利益は spread や手数料により異なる場合があります。
* **計画に使う:** トレードに入る前のリスク/リワードの計算に最適です。
* **pip value:** あなたの lot サイズで 1 pip がいくらに相当するかを計算するのに使用します。

---

## 🔗 使用例

### 1) BUY トレードの利益を計算する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # EURUSD BUY 0.10 lots の利益を計算する
        # エントリー: 1.10000、決済: 1.10100（10 pips の利益）
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[利益計算]")
        print(f"  エントリー: 1.10000")
        print(f"  決済: 1.10100")
        print(f"  数量: 0.10 lots")
        print(f"  利益: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) SELL トレードの損失を計算する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # EURUSD SELL 0.01 lots の損失を計算する
        # エントリー: 1.10000、決済: 1.10050（5 pips の損失）
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # 価格が逆行した
        )

        result = await account.order_calc_profit(request)

        print(f"[損失計算]")
        print(f"  エントリー: 1.10000")
        print(f"  決済: 1.10050")
        print(f"  数量: 0.01 lots")
        print(f"  損失: ${result.profit:.2f}")  # 負の値になる

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) リスク/リワード比を計算する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips の SL
        take_profit = 1.10100  # 10 pips の TP

        # 潜在的な損失を計算する（SL に到達）
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # 潜在的な利益を計算する（TP に到達）
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] 計算されたリスクが 0 です。R:R 比を計算できません。")
            return

        rr_ratio = reward / risk

        print(f"[リスク/リワード分析]")
        print(f"  エントリー: {entry}")
        print(f"  SL: {stop_loss}（リスク: ${risk:.2f}）")
        print(f"  TP: {take_profit}（リワード: ${reward:.2f}）")
        print(f"  R:R 比: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) pip value を計算する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # EURUSD 0.10 lots の 1 pip の価値を計算する
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip の変動
        )

        result = await account.order_calc_profit(request)

        print(f"[pip value 計算]")
        print(f"  シンボル: EURUSD")
        print(f"  数量: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) シンボル間で収益性を比較する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[収益性の比較]")
        print("同じ pip 変動（10 pips）、同じ lot サイズ（0.10）")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) リスクに基づくポジションサイジング

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # 最大 $100 のリスク
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips の SL

        # 適切なサイズを見つけるために異なる lot サイズをテストする
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"数量: {volume} lots -> リスク: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] 最小数量でも最大リスク ${max_risk} を超えています")
        else:
            print(f"\n[RECOMMENDATION] 最大リスク ${max_risk} には {recommended_size} lots を使用してください")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 関連項目

* [OrderCalcMargin](./order_calc_margin.md) - 必要証拠金を計算する
* [OrderCheck](./order_check.md) - 発注前に注文を検証する
* [OrderSend](./order_send.md) - 成行注文または保留中注文を送信する
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 現在の価格を取得する
