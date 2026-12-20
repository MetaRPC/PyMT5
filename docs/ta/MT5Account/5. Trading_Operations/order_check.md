# Order செல்லுபடியாகுமா எனச் சரிபார்த்தல்

> தற்போதைய சந்தை நிலவரத்தில் ஒரு வர்த்தகக் கோரிக்கையை நிறைவேற்ற முடியுமா என்று சரிபார்க்கலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.order_check(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.TradeFunctions`
* **Protobuf வரையறை:** `OrderCheck` (`mt5-term-api-trade-functions.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் உள்ள enum-கள்:** 23 constant-களைக் கொண்ட 4 enum-கள் (4 உள்ளீடு)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** வர்த்தகக் கோரிக்கையை அனுப்புவதற்கு முன் அதை நிறைவேற்ற முடியுமா என்று சரிபார்க்கிறது.
* **எதற்கு?** கணக்கில் போதுமான margin உள்ளதா எனச் சரிபார்த்து order அளவுருக்களை உறுதிப்படுத்த.
* **அனுப்புவதற்கு முன் பயன்படுத்தவும்:** நிராகரிக்கப்படுவதைத் தவிர்க்க order-களை அனுப்பும் முன் எப்போதும் சரிபார்க்கவும்.

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* position-களைத் திறப்பதற்கு முன் போதுமான margin உள்ளதா என உறுதிப்படுத்துதல்
* order அளவுருக்களைச் சரிபார்த்தல் (விலை, volume, SL/TP)
* broker கட்டுப்பாடுகளைச் சரிபார்த்தல்
* margin தேவையைக் கணக்கிடுதல்
* balance/equity மாற்றங்களை மதிப்பிடுதல்
* order நிராகரிக்கப்படுவதைத் தடுத்தல்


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
        Trade request-ஐ வெற்றிகரமாகச் செயல்படுத்த முடியுமா எனச் சரிபார்க்கிறது.

        திருப்பும் மதிப்பு:
            OrderCheckData: Trade request சரிபார்ப்பின் முடிவு.
        """
```

**Request செய்தி:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // சரிபார்க்க வேண்டிய Trade request
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // volume in lots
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

## 🔽 உள்ளீடு

| அளவுரு                | வகை                           | விளக்கம்                                      |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | சரிபார்க்க வேண்டிய trade request                     |
| `deadline`           | `Optional[datetime]`           | செயல்பாட்டிற்கான deadline (விருப்பமானது)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | கோரிக்கையை ரத்து செய்யும் நிகழ்வு (விருப்பம்)        |

---

## ⬆️ வெளியீடு

சரிபார்ப்பு முடிவுகளுடன் `OrderCheckData` object-ஐ வழங்குகிறது.

**OrderCheckData புலங்கள்:**

| புலம்                    | வகை                          | விளக்கம்                               |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | சரிபார்ப்பு முடிவு அமைப்பு          |

**MrpcMqlTradeCheckResult புலங்கள்:**

| புலம்                  | வகை      | விளக்கம்                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | return code (0 = வெற்றி)            |
| `balance_after_deal` | `double`  | order செயல்படுத்திய பின் balance        |
| `equity_after_deal`  | `double`  | order செயல்படுத்திய பின் equity         |
| `profit`             | `double`  | மதிப்பிடப்பட்ட லாபம்/நட்டம்                |
| `margin`             | `double`  | தேவையான margin                      |
| `free_margin`        | `double`  | order-க்குப் பின் free margin              |
| `margin_level`       | `double`  | margin நிலை சதவீதம்              |
| `comment`            | `string`  | comment அல்லது error விளக்கம்         |

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

வர்த்தகச் செயல்பாட்டு வகையைக் குறிப்பிட `MrpcMqlTradeRequest`-இல் பயன்படுத்தப்படுகிறது.

| மாறிலியின் பெய          | மதிப்பு | விளக்கம்                               |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | market order வைப்பது                   |
| `TRADE_ACTION_PENDING`  | 1     | pending order வைப்பது                  |
| `TRADE_ACTION_SLTP`     | 2     | SL/TP-ஐ மாற்றுதல்                         |
| `TRADE_ACTION_MODIFY`   | 3     | order-ஐ மாற்றுதல்                         |
| `TRADE_ACTION_REMOVE`   | 4     | order-ஐ நீக்குதல்                         |
| `TRADE_ACTION_CLOSE_BY` | 5     | எதிர் position-ஐக் கொண்டு மூடுதல்           |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum மதிப்புகளை அணுகுதல்
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

order வகையைக் குறிப்பிட `MrpcMqlTradeRequest`-இல் பயன்படுத்தப்படுகிறது.

| மாறிலியின் பெய                  | மதிப்பு | விளக்கம்                               |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | சந்தை விலையில் வாங்கும் ஆர்டர் (BUY)                     |
| `ORDER_TYPE_TF_SELL`           | 1     | சந்தை விலையில் விற்கும் ஆர்டர் (SELL)                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | நிலுவையில் உள்ள BUY LIMIT order              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | நிலுவையில் உள்ள SELL LIMIT order             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | நிலுவையில் உள்ள BUY STOP order               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | நிலுவையில் உள்ள SELL STOP order              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | நிலுவையில் உள்ள BUY STOP LIMIT order         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | நிலுவையில் உள்ள SELL STOP LIMIT order        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | எதிர் position-ஐக் கொண்டு மூடுதல்           |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum மதிப்புகளை அணுகுதல்
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

order நிறைவேற்றும் முறையைக் குறிப்பிட `MrpcMqlTradeRequest`-இல் பயன்படுத்தப்படுகிறது.

| மாறிலியின் பெய          | மதிப்பு | விளக்கம்                               |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | முழு volume-ஐ நிறைவேற்றவும்; முடியாவிட்டால் ரத்து செய்யவும்                         |
| `ORDER_FILLING_IOC`     | 1     | கிடைப்பதை உடனே நிறைவேற்றி, மீதியை ரத்து செய்யவும்                  |
| `ORDER_FILLING_RETURN`  | 2     | கிடைக்கும் volume-ஐச் செயல்படுத்தி, மீதியை system-இல் விடுதல்                         |
| `ORDER_FILLING_BOC`     | 3     | order book-இல் சேர்க்கவும்; உடனே நிறைவேறினால் ரத்து செய்யவும்                       |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum மதிப்புகளை அணுகுதல்
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

order செல்லுபடியாகும் காலத்தைக் குறிப்பிட `MrpcMqlTradeRequest`-இல் பயன்படுத்தப்படுகிறது.

| மாறிலியின் பெய              | மதிப்பு | விளக்கம்                               |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | ரத்து செய்யும் வரை செல்லுபடியாகும்                  |
| `ORDER_TIME_DAY`           | 1     | நடப்பு trading நாளின் முடிவு வரை செல்லுபடியாகும்        |
| `ORDER_TIME_SPECIFIED`     | 2     | குறிப்பிட்ட தேதி வரை செல்லுபடியாகும் and time             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | குறிப்பிட்ட நாள் வரை செல்லுபடியாகும்              |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum மதிப்புகளை அணுகுதல்
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OrderCheck - செயல்படும் விதம்](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **order செயல்படுத்தப்படாது:** இந்த method order-ஐச் செயல்படுத்தாது; சரிபார்க்க மட்டுமே செய்கிறது.
* **nested அமைப்பு:** request-இல் `MrpcMqlTradeRequest` கொண்ட `OrderCheckRequest` பயன்படுத்தப்படுகிறது.
* **margin சரிபார்ப்பு:** தேவையான margin மற்றும் order-க்குப் பின் மீதமிருக்கும் free margin-ஐ வழங்குகிறது.
* **return code:** `returned_code` புலத்தைச் சரிபார்க்கவும் (0 = வெற்றி).
* **சிறந்த நடைமுறை:** அனுப்புவதற்கு முன் எப்போதும் சரிபார்க்கவும்; குறிப்பாக அதிக volume உள்ளபோது.
* **Order நிறைவேறும் என்பதற்கான உத்தரவாதம் அல்ல:** சரிபார்ப்பு வெற்றி பெற்றாலும் order நிறைவேறும் என உறுதி இல்லை; `order_send`-க்கு முன் market நிலைகள் (விலை, spread, margin) மாறக்கூடும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) அடிப்படை order சரிபார்ப்பு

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
        # order check request-ஐ உருவாக்குதல்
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

        # order செல்லுபடியாகுமா எனச் சரிபார்த்தல்
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = செல்லுபடியாகும்
            print(f"[VALID] Order-ஐச் செயல்படுத்தலாம்!")
            print(f"  தேவையான margin: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  பின்னர் மீதமுள்ள free margin: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  பின்னர் Balance: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Order-ஐச் செயல்படுத்த முடியாது!")
            print(f"  குறியீடு: {result.mql_trade_check_result.returned_code}")
            print(f"  Comment: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) சரிபார்த்து அனுப்பும் முறை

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
        # order check request-ஐ உருவாக்குதல்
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

        # முதலில் order-ஐச் சரிபார்த்தல்
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] Order செல்லுபடியாகும்")
            print(f"  margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # இப்போது order-ஐ market order-ஆக அனுப்புதல்.
            # OrderSendRequest flat அமைப்பைக் கொண்டது (mql_trade_request இல்லை); இது trading_helper-இல் உள்ளது.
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
                print(f"[வெற்றி] Order செயல்படுத்தப்பட்டது!")
                print(f"  பரிவர்த்தனை: #{send_result.deal}")
                print(f"  விலை: {send_result.price}")
            else:
                print(f"[தோல்வி] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] Order-ஐ அனுப்ப முடியாது")
            print(f"  காரணம்: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) பல volume-களைச் சரிபார்த்தல்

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
        print("EURUSD BUY-க்கான volume-களைச் சரிபார்க்கிறது:")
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
                print(f"[OK] {volume:>6.2f} lot - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[தோல்வி] {volume:>6.2f} lot - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) அதிகபட்ச volume-ஐக் கண்டறிதல்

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

        # அதிகபட்ச volume-ஐக் கண்டறிய binary search
        current = 0.01

        while current <= 10.0:  # அதிகபட்சம் 10 lot வரை சரிபார்க்கவும்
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

        print(f"[RESULT] அதிகபட்ச volume: {max_volume:.2f} lot")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) margin பயன்பாட்டைக் கணக்கிடுதல்

 > **குறிப்பு:** தேவையான margin என்பது வர்த்தகத்தின் அதிகபட்ச இழப்பு அல்ல. இது risk-ஐ அல்ல, **margin பயன்பாட்டை** அளவிடுகிறது; உண்மையான risk-ஐ (SL வரை ஏற்படும் இழப்பை) கணக்கிட `order_calc_profit` பயன்படுத்தவும்.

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
        # தற்போதைய balance-ஐப் பெறுதல்
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # order-ஐச் சரிபார்த்தல்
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

            print(f"[margin பயன்பாடு]")
            print(f"  வர்த்தக அளவு: {volume:.2f} lots")
            print(f"  தற்போதைய balance: ${current_balance:,.2f}")
            print(f"  தேவையான margin: ${margin_required:,.2f}")
            print(f"  margin பயன்பாடு: {margin_use_percent:.2f}% of balance")
            print(f"  பின்னர் மீதமுள்ள free margin: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[பிழை] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) தானியங்கி வர்த்தகத்திற்கு முன் order-ஐச் சரிபார்த்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """செயல்படுத்தும் முன் order-ஐச் சரிபார்க்கவும்"""

        # order-ஐச் சரிபார்த்தல்
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # free margin வரம்பைச் சரிபார்த்தல் (எ.கா., குறைந்தபட்சம் 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # order-ஐ செயல்படுத்துதல். OrderSendRequest flat அமைப்பைக் கொண்டது (mql_trade_request இல்லை);
        # இது trading_helper-இல் உள்ளது; சரிபார்க்கப்பட்ட புலங்களை மாற்றி அமைக்கவும் (TF மற்றும் TMT5 order
        # வகைகள் ஒரே எண் மதிப்புகளைப் பகிர்வதால் order_type -> operation மாற்றம் பாதுகாப்பானது).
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
        # trade request-ஐ உருவாக்குதல்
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
            print(f"[வெற்றி] பரிவர்த்தனை: #{result['deal']}, விலை: {result['price']}")
        else:
            print(f"[தோல்வி] நிலை: {result['stage']}, error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [OrderSend](./order_send.md) - சரிபார்த்த பிறகு order-களை அனுப்புதல்
* [OrderCalcMargin](./order_calc_margin.md) - margin-ஐ மட்டும் கணக்கிடுதல்
* [OrderCalcProfit](./order_calc_profit.md) - சாத்தியமான லாபம்/நட்டத்தைக் கணக்கிடுதல்
* [AccountSummary](../1.%20Account_Information/account_summary.md) - கணக்கின் balance/margin-ஐப் பெறுதல்
