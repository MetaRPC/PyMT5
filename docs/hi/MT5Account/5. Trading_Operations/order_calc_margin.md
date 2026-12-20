# नियोजित trade के लिए आवश्यक margin की गणना करें

> **Request:** नियोजित trade operation के लिए आवश्यक margin की गणना करें।

**API जानकारी:**

* **Python API:** `MT5Account.order_calc_margin(...)` (में परिभाषित `package/MetaRpcMT5/mt5_account.py`)
* **gRPC सेवा:** `mt5_term_api.TradeFunctions`
* **Proto परिभाषा:** `OrderCalcMargin` (में परिभाषित `mt5-term-api-trade-functions.proto`)
* **इस method में enums:** 1 enum जिसमें 9 constants हैं (1 input)

### RPC

* **सेवा:** `mt5_term_api.TradeFunctions`
* **विधि:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **बनाया गया low-level client:** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 मुख्य बातें

* **यह क्या करता है।** trade execute किए बिना उसके लिए आवश्यक margin की गणना करता है।
* **इसकी ज़रूरत क्यों पड़ती है।** position size तय करने और risk management की योजना बनाने के लिए।
* **Account currency।** margin आपके account की currency में लौटाता है (USD, EUR आदि)।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* trade करने से पहले आवश्यक margin की गणना करने के लिए
* उपलब्ध margin के आधार पर अधिकतम position size तय करने के लिए
* कई positions की योजना बनाने के लिए
* risk management की गणना के लिए
* portfolio margin का विश्लेषण करने के लिए
* अलग-अलग symbols के margin requirements की तुलना करने के लिए

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OrderCalcMargin - यह कैसे काम करता है](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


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
        Calculates the margin required for a planned trade operation.

        Returns:
            OrderCalcMarginData: The required margin in account currency.
        """
```

**Request का message:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | margin की गणना के लिए request                    |
| `deadline`           | `Optional[datetime]`           | operation की समय-सीमा (वैकल्पिक)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request रद्द करने का event (वैकल्पिक)        |

**OrderCalcMarginRequest के fields:**

| फ़ील्ड        | प्रकार                    | विवरण                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | symbol का नाम (जैसे, "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Order का प्रकार (enum)                    |
| `volume`     | `double`                | lots में trade की मात्रा                 |
| `open_price` | `double`                | Order खोलने की price                     |

---

## ⬆️ आउटपुट

margin calculation के साथ `OrderCalcMarginData` object लौटाता है।

**OrderCalcMarginData के fields:**

| फ़ील्ड    | प्रकार     | विवरण                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Account currency में आवश्यक margin  |

---

## 🧱 संबंधित enums (proto से)

### `ENUM_ORDER_TYPE_TF`

margin की गणना के लिए order type बताने हेतु `OrderCalcMarginRequest` में उपयोग किया जाता है।

| Constant Name                 | Value | विवरण                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | market BUY order                     |
| `ORDER_TYPE_TF_SELL`          | 1     | market SELL order                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | BUY LIMIT pending order              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | SELL LIMIT pending order             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | BUY STOP pending order               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | SELL STOP pending order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | BUY STOP LIMIT pending order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | SELL STOP LIMIT pending order        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | विपरीत position के ज़रिए close करें           |

**उपयोग:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# enum मान प्राप्त करें
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से सुरक्षा और `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Order execute नहीं होता:** यह method केवल margin की गणना करता है; orders execute नहीं करता।
* **वही request structure:** इसकी संरचना `order_send` जैसी ही है।
* **Leverage का असर:** परिणाम symbol के leverage और account settings पर निर्भर करता है।
* **Real-time calculation:** गणना के लिए मौजूदा market prices का उपयोग होता है।
* **`order_check` से अलग:** यह केवल margin लौटाता है; `order_check` पूरे order की जाँच करता है।

---

## 🔗 उपयोग के उदाहरण

### 1) की गणना करें: single trade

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
        # की गणना करें: 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Margin की गणना:")
        print(f"  symbol: EURUSD")
        print(f"  मात्रा: 0.10 lots")
        print(f"  आवश्यक margin: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) अलग-अलग symbols के margin की तुलना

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
        print(f"{volume} lots के लिए margin की आवश्यकता:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Margin, मौजूदा price और symbol की specifications पर निर्भर करता है:
            # तय price के बजाय मौजूदा quote का उपयोग करें।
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

### 3) अधिकतम position size की गणना

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """free margin के X% को ध्यान में रखकर position का अधिकतम size निकालें।"""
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
        # उपलब्ध margin प्राप्त करें
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"{symbol} के लिए अधिकतम position size की गणना:")
        print(f"  उपलब्ध margin: ${summary.account_margin_free:,.2f}")
        print(f"  उपयोग में लिया जा रहा margin {margin_percent}% = ${available_margin:,.2f}\n")

        # Margin symbol की वास्तविक price पर निर्भर करता है; मौजूदा quote का उपयोग करें।
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # अधिकतम मात्रा खोजने के लिए binary search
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

        print(f"[RESULT] अधिकतम position size: {best_volume:.2f} lots")

        # अंतिम गणना की पुष्टि करें
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  आवश्यक margin: ${final_result.margin:,.2f}")
        print(f"  margin उपयोग: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Portfolio margin की गणना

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

    # नियोजित portfolio
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # खाते की मौजूदा स्थिति प्राप्त करें
        summary = await account.account_summary()

        print(f"portfolio के margin का विश्लेषण\n")
        print(f"वर्तमान स्थिति:")
        print(f"  खाते का balance: ${summary.account_balance:,.2f}")
        print(f"  उपलब्ध margin: ${summary.account_margin_free:,.2f}\n")

        print(f"नियोजित trades:")
        print(f"{'Symbol':<10} {'Volume':<10} {'Margin':<15}")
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
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # जाँचें कि portfolio उपलब्ध margin में समाता है या नहीं
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] portfolio का margin, उपलब्ध सीमा के भीतर है!")
            print(f"  margin उपयोग: {usage_percent:.1f}%")
            print(f"  शेष उपलब्ध margin: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] पर्याप्त margin नहीं है!")
            print(f"  आवश्यक: ${total_margin:,.2f}")
            print(f"  उपलब्ध: ${summary.account_margin_free:,.2f}")
            print(f"  कमी: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Margin उपयोग के आधार पर position size तय करना

> **ध्यान दें:** आवश्यक margin, trade का अधिकतम loss **नहीं** है। इस उदाहरण में **margin उपयोग** को balance के प्रतिशत के रूप में सीमित किया गया है। वास्तविक risk (Stop Loss तक होने वाला संभावित loss) के आधार पर volume तय करने के लिए SL price के साथ `order_calc_profit` इस्तेमाल करें।

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """account balance के X% तक margin उपयोग सीमित रखते हुए position का size तय करें।"""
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
        # खाते का balance प्राप्त करें
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Margin symbol की वास्तविक price पर निर्भर करता है; मौजूदा quote का उपयोग करें।
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"{symbol} के लिए margin उपयोग के आधार पर position size:")
        print(f"  खाते का balance: ${summary.account_balance:,.2f}")
        print(f"  अधिकतम margin उपयोग: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # अलग-अलग मात्राएँ जाँचें
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Margin':<15} {'Balance का %':<15}")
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

### 6) Margin की गणना के लिए helper class

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache calculations

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """cache का उपयोग करके margin प्राप्त करें।"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Margin symbol की वास्तविक price पर निर्भर करता है; मौजूदा quote का उपयोग करें।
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
        """symbol का effective leverage निकालें।

        `contract_size` symbol का contract size है (standard FX pairs के लिए 100000)।
        दूसरे instruments के लिए symbol का वास्तविक contract size दें।
        """
        # मौजूदा price (symbol_info_tick सीधे tick लौटाता है)
        tick = await self.account.symbol_info_tick(symbol)

        # दिए गए volume के लिए margin निकालें
        margin = await self.get_margin(symbol, volume)

        # Contract value (अनुबंध का मूल्य) = price * contract_size * volume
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
        # margin की गणना करें
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"EURUSD के 0.10 lots के लिए margin: ${margin:,.2f}")

        # leverage की गणना करें
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"प्रभावी leverage: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 यह भी देखें

* [OrderCheck](./order_check.md) - Order की पूरी जाँच (margin सहित)
* [OrderCalcProfit](./order_calc_profit.md) - संभावित profit/loss की गणना करें
* [OrderSend](./order_send.md) - Orders execute करें
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Account के margin की जानकारी पाएँ
