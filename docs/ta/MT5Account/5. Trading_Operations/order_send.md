# Market அல்லது pending order-ஐ அனுப்புதல்

> சந்தை ஆர்டர் அல்லது நிலுவை ஆர்டரை வர்த்தகச் சேவையகத்துக்கு அனுப்பலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.order_send(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.TradingHelper`
* **Protobuf வரையறை:** `OrderSend` (`mt5-term-api-trading-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் உள்ள enum-கள்:** 13 constant-களைக் கொண்ட 2 enum-கள் (2 உள்ளீடு)

### RPC

* **Service:** `mt5_term_api.TradingHelper`
* **Method:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** MT5 வர்த்தகச் சேவையகத்துக்குச் சந்தை ஆர்டர்களையோ நிலுவை ஆர்டர்களையோ அனுப்புகிறது.
* **எதற்கு?** position-களைத் திறக்கவும் pending order-களை வைக்கவும் பயன்படும் முதன்மை method.
* **வெற்றிக் குறியீடு:** return code 10009 என்றால் செயல்பாடு வெற்றியடைந்தது.

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* market position-களைத் திறத்தல் (BUY அல்லது SELL)
* pending order-களை வைப்பது (LIMIT, STOP, STOP_LIMIT)
* Stop Loss மற்றும் Take Profit நிலைகளை அமைத்தல்
* order காலாவதி நேரத்தைக் குறிப்பிடுதல்
* order comment-கள் மற்றும் magic number-களைச் சேர்த்தல்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OrderSend - செயல்படும் விதம்](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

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
        Market அல்லது pending order-ஐ trading server-க்கு asynchronous-ஆக அனுப்புகிறது.

        திருப்பும் மதிப்பு:
            OrderSendData: Deal/order உறுதிப்படுத்தல் data கொண்ட response.
        """
```

**Request செய்தி:**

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

## 🔽 உள்ளீடு

| அளவுரு                | வகை                           | விளக்கம்                                      |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | order request (மேலுள்ள புலங்களைப் பார்க்கவும்)              |
| `deadline`           | `Optional[datetime]`           | செயல்பாட்டிற்கான deadline (விருப்பமானது)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | கோரிக்கையை ரத்து செய்யும் நிகழ்வு (விருப்பம்)        |

---

## ⬆️ வெளியீடு

`OrderSendData` object-ஐ வழங்குகிறது.

**OrderSendData புலங்கள்:**

| புலம்                         | வகை      | விளக்கம்                               |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | return code (10009 = வெற்றி)        |
| `deal`                        | `uint32`  | market order-க்கான deal ticket      |
| `order`                       | `uint32`  | pending order-க்கான order ticket    |
| `volume`                      | `double`  | செயல்படுத்தப்பட்ட volume                      |
| `price`                       | `double`  | செயல்படுத்திய விலை                      |
| `bid`                         | `double`  | தற்போதைய Bid விலை                    |
| `ask`                         | `double`  | தற்போதைய Ask விலை                    |
| `comment`                     | `string`  | தரகரின் குறிப்பு                       |
| `request_id`                  | `uint32`  | கோரிக்கை ID                           |
| `ret_code_external`           | `uint64`  | வெளிப்புற return code                 |
| `returned_string_code`        | `string`  | உரை வடிவிலான முடிவுக் குறியீடு                   |
| `returned_code_description`   | `string`  | return code-க்கான விளக்கம்           |

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

### `TMT5_ENUM_ORDER_TYPE`

order வகையைக் குறிப்பிட `OrderSendRequest`-இல் பயன்படுத்தப்படுகிறது.

| மாறிலியின் பெய                     | மதிப்பு | விளக்கம்                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | சந்தை விலையில் வாங்கும் ஆர்டர் (BUY)                     |
| `TMT5_ORDER_TYPE_SELL`            | 1     | சந்தை விலையில் விற்கும் ஆர்டர் (SELL)                    |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | நிலுவையில் உள்ள BUY LIMIT order              |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | நிலுவையில் உள்ள SELL LIMIT order             |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | நிலுவையில் உள்ள BUY STOP order               |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | நிலுவையில் உள்ள SELL STOP order              |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | நிலுவையில் உள்ள BUY STOP LIMIT order         |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | நிலுவையில் உள்ள SELL STOP LIMIT order        |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | எதிர் position-ஐக் கொண்டு மூடுதல்           |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum மதிப்புகளை அணுகுதல்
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

order செல்லுபடியாகும் காலத்தைக் குறிப்பிட `OrderSendRequest`-இல் பயன்படுத்தப்படுகிறது.

| மாறிலியின் பெய                   | மதிப்பு | விளக்கம்                               |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | ரத்து செய்யும் வரை செல்லுபடியாகும்                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | நடப்பு trading நாளின் முடிவு வரை செல்லுபடியாகும்        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | குறிப்பிட்ட தேதி வரை செல்லுபடியாகும்             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | குறிப்பிட்ட நாள் வரை செல்லுபடியாகும்              |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum மதிப்புகளை அணுகுதல்
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **Return code:** வெற்றியை உறுதிப்படுத்த `returned_code == 10009` என்பதை எப்போதும் சரிபார்க்கவும்.
* **Market மற்றும் pending:** market order-களுக்கு operation 0 (BUY) அல்லது 1 (SELL) பயன்படுத்தவும்; மற்ற code-கள் pending order-களுக்கானவை.
* **Slippage:** விலை மாற்றத்திற்கு இடமளிக்க market order-களுக்கு பொருத்தமான slippage-ஐ அமைக்கவும்.
* **volume:** volume lot-களில் குறிப்பிடப்படுகிறது (எ.கா., 0.01 = 1 micro lot).
* **SL/TP:** order வைக்கும் போதே அமைக்கலாம் அல்லது பின்னர் மாற்றலாம்.
* **Magic number:** உங்கள் EA அனுப்பிய order-களை அடையாளம் காண `expert_id` பயன்படுத்தவும்.
* **Result (deal/order):** `order_send`, `deal` (deal ID) மற்றும் `order` (pending order ticket) ஆகியவற்றைத் தரும். உருவான **position**-ஐ மாற்றவோ மூடவோ `deal`-ஐ position ticket ஆகப் பயன்படுத்த வேண்டாம்; `opened_orders().position_infos`-இலிருந்து ticket-ஐப் பெறவும்.
* **சரிபார்ப்பு:** order-ஐ அனுப்புவதற்கு முன் உறுதிப்படுத்த `order_check` பயன்படுத்தவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) market BUY order-ஐ அனுப்புதல்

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
        # market BUY order request-ஐ உருவாக்குதல்
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lot (1 micro lot)
            price=0,      # market order-களுக்கு 0
            slippage=20,  # அதிகபட்ச slippage 20 points
            stop_loss=0,  # No SL
            take_profit=0,  # No TP
            comment="Market BUY",
            expert_id=12345
        )

        # order-ஐ அனுப்புதல்
        result = await account.order_send(request)

        # முடிவைச் சரிபார்த்தல்
        if result.returned_code == 10009:
            print(f"[வெற்றி] Order செயல்படுத்தப்பட்டது!")
            print(f"  பரிவர்த்தனை: #{result.deal}")
            print(f"  வர்த்தக அளவு: {result.volume}")
            print(f"  விலை: {result.price}")
            print(f"  விற்பனை விலை (BID): {result.bid}, Ask: {result.ask}")
        else:
            print(f"[தோல்வி] குறியீடு: {result.returned_code}")
            print(f"  விளக்கம்: {result.returned_code_description}")
            print(f"  Comment: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) SL/TP உடன் market order அனுப்புதல்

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
        # முதலில் தற்போதைய விலையைப் பெறுதல்
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # SL/TP நிலைகளைக் கணக்கிடுதல் (50 pip)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pip கீழே
        tp_price = current_ask + (50 * pip_size)  # 50 pip மேலே

        # SL/TP உடன் BUY order-ஐ உருவாக்குதல்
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
            print(f"[வெற்றி] SL/TP உடன் Order செயல்படுத்தப்பட்டது!")
            print(f"  நுழைவு: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[தோல்வி] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) நிலுவையில் உள்ள BUY LIMIT order வைப்பது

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
        # தற்போதைய விலையைப் பெறுதல்
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # தற்போதைய விலைக்குக் கீழே 20 pip-இல் BUY LIMIT வைப்பது
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # BUY LIMIT order-ஐ உருவாக்குதல்
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # pending order-களுக்கு பயன்படுத்தப்படாது
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[வெற்றி] BUY LIMIT order வைக்கப்பட்டது!")
            print(f"  ஆர்டர்: #{result.order}")
            print(f"  விலை: {limit_price:.5f}")
            print(f"  தற்போதைய விலை: {current_bid:.5f}")
        else:
            print(f"[தோல்வி] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) காலாவதி நேரத்துடன் BUY STOP order வைப்பது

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
        # தற்போதைய விலையைப் பெறுதல்
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # தற்போதைய விலைக்கு மேலே 20 pip-இல் BUY STOP வைப்பது
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # இப்போதிலிருந்து 1 மணி நேரத்திற்குப் பிறகு காலாவதியாகும்படி அமைத்தல்
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # BUY STOP order-ஐ உருவாக்குதல்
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
            print(f"[வெற்றி] BUY STOP order வைக்கப்பட்டது!")
            print(f"  ஆர்டர்: #{result.order}")
            print(f"  விலை: {stop_price:.5f}")
            print(f"  காலாவதி: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[தோல்வி] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) error-handling உடன் பல order-களைச் செயல்படுத்துதல்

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
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[தோல்வி] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[பிழை] {symbol}: {e}")

        print(f"\n[SUMMARY] வெற்றி: {successful}, தோல்வி: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) மீண்டும் முயற்சிக்கும் logic உடன் order அனுப்புதல்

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
    retry_delay = 1.0  # விநாடிகள்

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
            print(f"[முயற்சி {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[வெற்றி] முயற்சி எண் {attempt}-இல் Order செயல்படுத்தப்பட்டது!")
                print(f"  பரிவர்த்தனை: #{result.deal}")
                print(f"  விலை: {result.price}")
                break
            else:
                print(f"[தோல்வி] குறியீடு: {result.returned_code}")
                print(f"  விளக்கம்: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  {retry_delay} விநாடிகளில் மீண்டும் முயற்சிக்கிறது...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  அதிகபட்ச retry எண்ணிக்கையை எட்டிவிட்டது. கைவிடப்படுகிறது.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [OrderCheck](./order_check.md) - அனுப்புவதற்கு முன் order-ஐச் சரிபார்த்தல்
* [OrderModify](./order_modify.md) - ஏற்கனவே உள்ள order-களை மாற்றுதல்
* [OrderClose](./order_close.md) - position-களை மூடுதல்
* [OrderCalcMargin](./order_calc_margin.md) - தேவையான margin-ஐக் கணக்கிடுதல்
* [OrderCalcProfit](./order_calc_profit.md) - சாத்தியமான லாபம்/நட்டத்தைக் கணக்கிடுதல்
