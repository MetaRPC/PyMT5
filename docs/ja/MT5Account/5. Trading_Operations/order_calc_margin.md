# 必要証拠金を計算する

> **リクエスト:** 計画中のトレード操作に必要な証拠金を計算します。

**API 情報:**

* **Python API:** `MT5Account.order_calc_margin(...)`（`package/MetaRpcMT5/mt5_account.py` で定義）
* **gRPC サービス:** `mt5_term_api.TradeFunctions`
* **Proto 定義:** `OrderCalcMargin`（`mt5-term-api-trade-functions.proto` で定義）
* **このメソッドの enum:** 1 個の enum、9 個の定数（入力 1）

### RPC

* **サービス:** `mt5_term_api.TradeFunctions`
* **メソッド:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **低レベルクライアント（生成済み）:** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 要点のみ

* **これは何か。** トレードを実行せずに必要証拠金を計算します。
* **なぜ必要か。** ポジションサイジングとリスク管理を計画できます。
* **口座通貨。** 証拠金を口座通貨（USD、EUR など）で返します。

---

## 🎯 目的

次のために使用します:

* トレード前に必要証拠金を計算する
* 利用可能な証拠金で可能な最大ポジションサイズを決定する
* 複数のポジションを計画する
* リスク管理の計算
* ポートフォリオの証拠金分析
* シンボル間で必要証拠金を比較する

---

## 📚 チュートリアル

例を交えた詳細な行ごとの説明については、以下を参照してください:
**[OrderCalcMargin - 仕組み](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        計画中のトレード操作に必要な証拠金を計算する。

        Returns:
            OrderCalcMarginData: 口座通貨での必要証拠金。
        """
```

**リクエストメッセージ:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 入力

| パラメータ           | 型                             | 説明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | 証拠金計算のリクエスト                        |
| `deadline`           | `Optional[datetime]`           | 操作の期限（任意）                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | リクエストをキャンセルするための event（任意）|

**OrderCalcMarginRequest のフィールド:**

| フィールド   | 型                      | 説明                                 |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | シンボル名（例: "EURUSD"）           |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | 注文タイプ（enum）                   |
| `volume`     | `double`                | トレードの数量（lots）               |
| `open_price` | `double`                | 注文のオープン価格                   |

---

## ⬆️ 出力

証拠金計算を含む `OrderCalcMarginData` オブジェクトを返します。

**OrderCalcMarginData のフィールド:**

| フィールド | 型       | 説明                                 |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | 口座通貨での必要証拠金               |

---

## 🧱 関連する enum（proto より）

### `ENUM_ORDER_TYPE_TF`

`OrderCalcMarginRequest` で証拠金計算の注文タイプを指定するために使用されます。

| 定数名                        | 値    | 説明                                 |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | 成行 buy 注文                        |
| `ORDER_TYPE_TF_SELL`          | 1     | 成行 sell 注文                       |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Buy limit 保留中注文                 |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Sell limit 保留中注文                |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Buy stop 保留中注文                  |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Sell stop 保留中注文                 |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Buy stop limit 保留中注文            |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Sell stop limit 保留中注文           |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | 反対ポジションでクローズ             |

**使い方:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# enum の値にアクセスする
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続機能があり、一時的な gRPC エラーに対する保護が組み込まれています。
* **実行しない:** このメソッドは証拠金を計算するだけで、注文は実行しません。
* **同じ request:** `order_send` と同一の request 構造を使用します。
* **レバレッジの影響:** 結果はシンボルのレバレッジと口座の設定に依存します。
* **リアルタイム計算:** 計算には現在の市場価格を使用します。
* **order_check との違い:** これは証拠金のみを返しますが、`order_check` は注文全体を検証します。

---

## 🔗 使用例

### 1) 単一トレードの証拠金を計算する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # EURUSD 0.10 lots の証拠金を計算する
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] 証拠金計算:")
        print(f"  シンボル: EURUSD")
        print(f"  数量: 0.10 lots")
        print(f"  必要証拠金: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) シンボル間で証拠金を比較する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"{volume} lots の必要証拠金:\n")
        print(f"{'シンボル':<10} {'証拠金':<15}")
        print("-" * 30)

        for symbol in symbols:
            # 証拠金は実際の価格とシンボル仕様に依存する:
            # 固定価格ではなく現在の気配値を使用する。
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) 最大ポジションサイズを計算する

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """余剰証拠金の X% を使って最大ポジションサイズを計算する"""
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
        # 利用可能な証拠金を取得する
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"{symbol} の最大ポジションを計算中:")
        print(f"  余剰証拠金: ${summary.account_margin_free:,.2f}")
        print(f"  {margin_percent}% を使用 = ${available_margin:,.2f}\n")

        # 証拠金はシンボルの実際の価格に依存する。現在の気配値を使用する。
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # 最大数量を二分探索する
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] 最大ポジションサイズ: {best_volume:.2f} lots")

        # 最終計算を検証する
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  必要証拠金: ${final_result.margin:,.2f}")
        print(f"  証拠金使用率: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) ポートフォリオの証拠金計算

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 計画中のポートフォリオ
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # 現在の口座の状態を取得する
        summary = await account.account_summary()

        print(f"ポートフォリオの証拠金分析\n")
        print(f"現在の状態:")
        print(f"  残高: ${summary.account_balance:,.2f}")
        print(f"  余剰証拠金: ${summary.account_margin_free:,.2f}\n")

        print(f"計画中のトレード:")
        print(f"{'シンボル':<10} {'数量':<10} {'証拠金':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'合計':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # ポートフォリオが収まるか確認する
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] ポートフォリオは収まります！")
            print(f"  証拠金使用率: {usage_percent:.1f}%")
            print(f"  残りの余剰証拠金: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] 証拠金が不足しています！")
            print(f"  必要: ${total_margin:,.2f}")
            print(f"  利用可能: ${summary.account_margin_free:,.2f}")
            print(f"  不足分: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) 証拠金使用率によるポジションサイジング

> **注意:** 必要証拠金はトレードの最大損失では **ありません**。この例では **証拠金使用率** を残高に対する割合で上限設定します。実際のリスク（Stop Loss までの潜在的な損失）でサイジングするには、SL 価格を指定して `order_calc_profit` を使用してください。

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """証拠金使用率を残高の X% に上限設定してポジションをサイジングする"""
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
        # 口座残高を取得する
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # 証拠金はシンボルの実際の価格に依存する。現在の気配値を使用する。
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"{symbol} の証拠金使用率ベースのポジションサイジング:")
        print(f"  口座残高: ${summary.account_balance:,.2f}")
        print(f"  最大証拠金使用率: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # さまざまな数量をテストする
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'数量':<10} {'証拠金':<15} {'残高の%':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) 証拠金計算のヘルパークラス

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # 計算をキャッシュする

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """キャッシュ付きで証拠金を取得する"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # 証拠金はシンボルの実際の価格に依存する。現在の気配値を使用する。
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """シンボルの実効レバレッジを計算する。

        contract_size はシンボルの契約サイズ（100000 は標準的な
        FX ペアのみ）。それ以外の商品ではシンボルの実際の契約サイズを渡す。
        """
        # 現在価格（symbol_info_tick は tick を直接返す）
        tick = await self.account.symbol_info_tick(symbol)

        # 指定した数量の証拠金を計算する
        margin = await self.get_margin(symbol, volume)

        # 契約価値 = price * contract_size * volume
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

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

    calc = MarginCalculator(account)

    try:
        # 証拠金を計算する
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"EURUSD 0.10 lots の証拠金: ${margin:,.2f}")

        # レバレッジを計算する
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"実効レバレッジ: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 関連項目

* [OrderCheck](./order_check.md) - 完全な注文検証（証拠金を含む）
* [OrderCalcProfit](./order_calc_profit.md) - 潜在的な損益を計算する
* [OrderSend](./order_send.md) - 注文を実行する
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 口座の証拠金情報を取得する
