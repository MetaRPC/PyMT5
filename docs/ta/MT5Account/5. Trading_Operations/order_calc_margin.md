# தேவையான margin-ஐக் கணக்கிடுதல்

> ஆர்டர் இடுவதற்கு முன் அதற்குத் தேவையான மார்ஜினைக் கணக்கிடலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.order_calc_margin(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.TradeFunctions`
* **Protobuf வரையறை:** `OrderCalcMargin` (`mt5-term-api-trade-functions.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் உள்ள enum-கள்:** 9 constant-களைக் கொண்ட 1 enum (1 உள்ளீடு)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** ஆர்டர் அனுப்புவதற்கு முன்பே அதற்குத் தேவையான மார்ஜினைக் கணக்கிடுகிறது.
* **எதற்கு?** position அளவையும் risk management-ஐயும் திட்டமிட.
* **கணக்கின் நாணயம்:** margin-ஐ உங்கள் கணக்கின் நாணயத்தில் (USD, EUR போன்றவை) வழங்குகிறது.

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* வர்த்தகத்திற்கு முன் margin தேவையைக் கணக்கிடுதல்
* கிடைக்கும் margin-க்கு ஏற்ற அதிகபட்ச position அளவை நிர்ணயித்தல்
* பல position-களைத் திட்டமிடுதல்
* risk management கணக்கீடுகள்
* portfolio margin பகுப்பாய்வு
* symbol-களுக்கு இடையிலான margin தேவைகளை ஒப்பிடுதல்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OrderCalcMargin - செயல்படும் விதம்](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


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
        திட்டமிட்ட வர்த்தகத்திற்குத் தேவையான margin-ஐக் கணக்கிடுகிறது.

        திருப்பும் மதிப்பு:
            OrderCalcMarginData: கணக்கின் நாணயத்தில் தேவையான margin.
        """
```

**Request செய்தி:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // வர்த்தக volume lot-களில்
  double open_price = 4;        // Order தொடக்க விலை
}
```

---

## 🔽 உள்ளீடு

| அளவுரு                | வகை                           | விளக்கம்                                      |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | margin கணக்கீட்டு request                    |
| `deadline`           | `Optional[datetime]`           | செயல்பாட்டிற்கான deadline (விருப்பமானது)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | கோரிக்கையை ரத்து செய்யும் நிகழ்வு (விருப்பம்)        |

**OrderCalcMarginRequest புலங்கள்:**

| புலம்          | வகை                     | விளக்கம்                               |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | symbol பெயர் (எ.கா., "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | order வகை (enum)                    |
| `volume`     | `double`                | வர்த்தக volume lot-களில்                 |
| `open_price` | `double`                | order தொடக்க விலை                     |

---

## ⬆️ வெளியீடு

margin கணக்கீட்டு முடிவுடன் `OrderCalcMarginData` object-ஐ வழங்குகிறது.

**OrderCalcMarginData புலங்கள்:**

| புலம்     | வகை     | விளக்கம்                               |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | கணக்கின் நாணயத்தில் தேவையான margin  |

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

### `ENUM_ORDER_TYPE_TF`

margin கணக்கீட்டிற்கான order வகையைக் குறிப்பிட `OrderCalcMarginRequest`-இல் பயன்படுத்தப்படுகிறது.

| மாறிலியின் பெய                 | மதிப்பு | விளக்கம்                               |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | சந்தை விலையில் வாங்கும் ஆர்டர் (BUY)                     |
| `ORDER_TYPE_TF_SELL`          | 1     | சந்தை விலையில் விற்கும் ஆர்டர் (SELL)                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | நிலுவையில் உள்ள BUY LIMIT order              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | நிலுவையில் உள்ள SELL LIMIT order             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | நிலுவையில் உள்ள BUY STOP order               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | நிலுவையில் உள்ள SELL STOP order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | நிலுவையில் உள்ள BUY STOP LIMIT order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | நிலுவையில் உள்ள SELL STOP LIMIT order        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | எதிர் position-ஐக் கொண்டு மூடுதல்           |

**பயன்பாடு:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# enum மதிப்புகளை அணுகுதல்
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **Order செயல்படுத்தாது:** இந்த method margin-ஐ மட்டுமே கணக்கிடும்; order-ஐ அனுப்பாது.
* **அதே request வடிவம்:** `order_send` பயன்படுத்தும் அதே request அமைப்பைப் பயன்படுத்துகிறது.
* **Leverage-இன் தாக்கம்:** முடிவு symbol leverage மற்றும் கணக்கு அமைப்புகளைப் பொறுத்தது.
* **நிகழ்நேரக் கணக்கீடு:** கணக்கிடுவதற்கு தற்போதைய market விலைகளைப் பயன்படுத்துகிறது.
* **order_check-இலிருந்து வேறுபாடு:** இது margin-ஐ மட்டும் கணக்கிடும்; `order_check` முழு order-ஐச் சரிபார்க்கும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) ஒரு வர்த்தகத்திற்கான margin-ஐக் கணக்கிடுதல்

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
        # EURUSD-இல் 0.10 lot-க்கான margin-ஐக் கணக்கிடுதல்
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[வெற்றி] margin கணக்கீடு:")
        print(f"  வர்த்தகக் குறியீடு: EURUSD")
        print(f"  வர்த்தக அளவு: 0.10 lot")
        print(f"  தேவையான margin: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) symbol-களுக்கிடையிலான margin-ஐ ஒப்பிடுதல்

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
        print(f"இதற்கான margin தேவைகள்: {volume} lots:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # margin, உண்மையான விலை மற்றும் symbol விவரக்குறிப்பைப் பொறுத்தது:
            # நிலையான விலையை அல்ல, தற்போதைய quote-ஐப் பயன்படுத்தவும்.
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

### 3) அதிகபட்ச position அளவைக் கணக்கிடுதல்

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Free margin-இன் X% பயன்படுத்தி அதிகபட்ச position அளவைக் கணக்கிடவும்"""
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
        # கிடைக்கும் margin-ஐப் பெறுதல்
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"அதிகபட்ச position-ஐக் கணக்கிடுகிறது: {symbol}:")
        print(f"  மீதமுள்ள free margin: ${summary.account_margin_free:,.2f}")
        print(f"  பயன்படுத்துவது: {margin_percent}% = ${available_margin:,.2f}\n")

        # margin, symbol-இன் உண்மையான விலையைப் பொறுத்தது; தற்போதைய quote-ஐப் பயன்படுத்தவும்.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # அதிகபட்ச volume-ஐக் கண்டறிய binary search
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

        print(f"[RESULT] அதிகபட்ச position அளவு: {best_volume:.2f} lot")

        # இறுதிக் கணக்கீட்டைச் சரிபார்த்தல்
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  தேவையான margin: ${final_result.margin:,.2f}")
        print(f"  margin பயன்பாடு: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) portfolio margin கணக்கீடு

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

    # திட்டமிட்ட portfolio
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # கணக்கின் தற்போதைய நிலையைப் பெறுதல்
        summary = await account.account_summary()

        print(f"portfolio margin பகுப்பாய்வு\n")
        print(f"தற்போதைய நிலை:")
        print(f"  கணக்கு balance: ${summary.account_balance:,.2f}")
        print(f"  மீதமுள்ள free margin: ${summary.account_margin_free:,.2f}\n")

        print(f"திட்டமிட்ட வர்த்தகங்கள்:")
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

        # portfolio-க்கு போதுமான margin உள்ளதா எனச் சரிபார்த்தல்
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] portfolio-க்கு margin போதுமானது!")
            print(f"  margin பயன்பாடு: {usage_percent:.1f}%")
            print(f"  மீதமுள்ள free margin: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[எச்சரிக்கை] போதுமான margin இல்லை!")
            print(f"  தேவை: ${total_margin:,.2f}")
            print(f"  கிடைப்பது: ${summary.account_margin_free:,.2f}")
            print(f"  பற்றாக்குறை: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) margin பயன்பாட்டின் அடிப்படையில் position அளவை நிர்ணயித்தல்

 > **குறிப்பு:** தேவையான margin என்பது வர்த்தகத்தின் அதிகபட்ச இழப்பு **அல்ல**. இந்த எடுத்துக்காட்டு balance-இன் சதவீதமாக **margin பயன்பாட்டை** வரம்பிடுகிறது; உண்மையான risk-ஐ (Stop Loss வரை ஏற்படக்கூடிய இழப்பை) வைத்து அளவை நிர்ணயிக்க, உங்கள் SL விலையுடன் `order_calc_profit` பயன்படுத்தவும்.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Balance-இன் X% அளவுக்குள் margin பயன்பாட்டைக் கட்டுப்படுத்தி position அளவைக் கணக்கிடவும்"""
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
        # கணக்கின் balance-ஐப் பெறுதல்
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # margin, symbol-இன் உண்மையான விலையைப் பொறுத்தது; தற்போதைய quote-ஐப் பயன்படுத்தவும்.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"{symbol}-க்கான margin பயன்பாட்டின் அடிப்படையில் position அளவு:")
        print(f"  கணக்கு balance: ${summary.account_balance:,.2f}")
        print(f"  அதிகபட்ச margin பயன்பாடு: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # வெவ்வேறு volume-களைச் சோதித்தல்
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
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

### 6) margin கணக்கிடும் helper class

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # கணக்கீடுகளை cache-இல் சேமித்தல்

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Cache பயன்படுத்தி margin-ஐப் பெறவும்"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # margin, symbol-இன் உண்மையான விலையைப் பொறுத்தது; தற்போதைய quote-ஐப் பயன்படுத்தவும்.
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
        """Symbol-க்கான effective leverage-ஐக் கணக்கிடவும்.

        contract_size என்பது symbol-இன் contract size (standard
        FX pairs-க்கு மட்டும் 100000); மற்ற instruments-க்கு அந்த symbol-இன் உண்மையான contract size-ஐ வழங்கவும்.
        """
        # தற்போதைய விலை (symbol_info_tick நேரடியாக tick-ஐ வழங்குகிறது)
        tick = await self.account.symbol_info_tick(symbol)

        # கொடுக்கப்பட்ட volume-க்கான margin-ஐக் கணக்கிடுதல்
        margin = await self.get_margin(symbol, volume)

        # ஒப்பந்த மதிப்பு = விலை * contract_size * volume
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
        # margin-ஐக் கணக்கிடுதல்
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"EURUSD-இல் 0.10 lot-க்கான margin: ${margin:,.2f}")

        # leverage-ஐக் கணக்கிடுதல்
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"effective leverage: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [OrderCheck](./order_check.md) - முழு order சரிபார்ப்பு (margin உட்பட)
* [OrderCalcProfit](./order_calc_profit.md) - சாத்தியமான லாபம்/நட்டத்தைக் கணக்கிடுதல்
* [OrderSend](./order_send.md) - order-களைச் செயல்படுத்துதல்
* [AccountSummary](../1.%20Account_Information/account_summary.md) - கணக்கின் margin தகவலைப் பெறுதல்
