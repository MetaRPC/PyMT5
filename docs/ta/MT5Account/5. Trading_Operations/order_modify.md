# Order அல்லது position-ஐ மாற்றுதல்

> ஆர்டர் அல்லது வர்த்தக நிலையின் Stop Loss, Take Profit, விலை, காலாவதி நேரம் ஆகியவற்றில் பொருந்தும் மதிப்புகளை மாற்றலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.order_modify(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.TradingHelper`
* **Protobuf வரையறை:** `OrderModify` (`mt5-term-api-trading-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் உள்ள enum-கள்:** 4 constant-களைக் கொண்ட 1 enum (1 உள்ளீடு)

### RPC

* **Service:** `mt5_term_api.TradingHelper`
* **Method:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** ஏற்கெனவே உள்ள ஆர்டர் அல்லது வர்த்தக நிலையின் SL/TP, விலை அல்லது காலாவதி நேரத்தை மாற்றுகிறது.
* **எதற்கு?** risk management நிலைகள் அல்லது pending order அளவுருக்களைச் சரிசெய்ய.
* **Set to zero.** SL அல்லது TP-ஐ நீக்க 0 பயன்படுத்தவும்.

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* Stop Loss நிலைகளைச் சேர்த்தல் அல்லது மாற்றுதல்
* Take Profit நிலைகளைச் சேர்த்தல் அல்லது மாற்றுதல்
* pending order விலைகளை மாற்றுதல்
* order காலாவதி நேரங்களைப் புதுப்பித்தல்
* trailing stop-களைச் சரிசெய்தல்
* SL/TP-ஐ நீக்குதல் (0 அமைக்கவும்)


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
        ஏற்கெனவே உள்ள order அல்லது position-ஐ asynchronous-ஆக மாற்றுகிறது.

        திருப்பும் மதிப்பு:
            OrderModifyData: புதுப்பிக்கப்பட்ட order/deal தகவல் கொண்ட response.
        """
```

**Request செய்தி:**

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

## 🔽 உள்ளீடு

| அளவுரு                | வகை                           | விளக்கம்                                      |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | மாற்றத்திற்கான request (மேலுள்ள புலங்களைப் பார்க்கவும்)       |
| `deadline`           | `Optional[datetime]`           | செயல்பாட்டிற்கான deadline (விருப்பமானது)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | கோரிக்கையை ரத்து செய்யும் நிகழ்வு (விருப்பம்)        |

---

## ⬆️ வெளியீடு

`OrderModifyData` object-ஐ வழங்குகிறது.

**OrderModifyData புலங்கள்:**

| புலம்                         | வகை      | விளக்கம்                               |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | return code (10009 = வெற்றி)        |
| `returned_string_code`        | `string`  | உரை வடிவிலான முடிவுக் குறியீடு                   |
| `returned_code_description`   | `string`  | return code-க்கான விளக்கம்           |
| `deal`                        | `uint64`  | செயல்படுத்தப்பட்டால் deal ticket            |
| `order`                       | `uint64`  | ஆர்டர் ticket                         |
| `volume`                      | `double`  | volume                               |
| `price`                       | `double`  | செயல்படுத்திய விலை                      |
| `bid`                         | `double`  | தற்போதைய Bid விலை                    |
| `ask`                         | `double`  | தற்போதைய Ask விலை                    |
| `comment`                     | `string`  | தரகரின் குறிப்பு                       |
| `request_id`                  | `uint64`  | கோரிக்கை ID                           |
| `ret_code_external`           | `uint32`  | வெளிப்புற return code                 |

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

### `TMT5_ENUM_ORDER_TYPE_TIME`

காலாவதி நேர வகையைக் குறிப்பிட `OrderModifyRequest`-இல் பயன்படுத்தப்படுகிறது.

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


## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OrderModify - செயல்படும் விதம்](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **நீக்க 0 அமைக்கவும்:** SL அல்லது TP-ஐ நீக்க `stop_loss=0` அல்லது `take_profit=0` அமைக்கவும்.
* **ஒரு level-ஐ வைத்திருக்க:** 0 அந்த level-ஐ நீக்கும். ஒன்றை மாற்றி மற்றொன்றை வைத்திருக்க, வைத்திருக்க வேண்டியதன் தற்போதைய மதிப்பை மீண்டும் அனுப்பவும் (`opened_orders().position_infos`-இலிருந்து பெறவும்).
* **Ticket-கள்:** position-க்கு அதன் position ticket-ஐயும் pending order-க்கு order ticket-ஐயும் பயன்படுத்தவும். `order_send` வழங்கும் `deal` மட்டும் position ticket அல்ல.
* **Pending order-கள்:** அவற்றின் விலையையும் காலாவதி நேரத்தையும் மாற்றலாம்.
* **Market position-கள்:** அவற்றின் SL/TP-ஐ மட்டும் மாற்றலாம்.
* **குறைந்தபட்ச இடைவெளி:** SL/TP-க்கும் தற்போதைய விலைக்கும் இடையிலான குறைந்தபட்ச இடைவெளியை broker கட்டாயப்படுத்தும்.
* **Freeze level:** market விலைக்கு மிக அருகிலுள்ள order-களை மாற்ற முடியாது (broker அமைப்பு).

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) position-க்கு Stop Loss சேர்த்தல்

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
        # தற்போதைய விலையைப் பெறுதல்
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # தற்போதைய விலைக்குக் கீழே 50 pip-இல் SL அமைத்தல்
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # SL சேர்க்க position-ஐ மாற்றுதல்
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 TP-ஐ நீக்கும் (வைத்திருக்க அதன் தற்போதைய மதிப்பை வழங்கவும்)
            price=0         # market position-களுக்கு பயன்படுத்தப்படாது
        )

        result = await account.order_modify(request)
        print(f"[வெற்றி] Stop Loss {sl_price:.5f} விலையில் சேர்க்கப்பட்டது")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) SL மற்றும் TP இரண்டையும் மாற்றுதல்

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
        # தற்போதைய விலையைப் பெறுதல்
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pip SL
        new_tp = current_bid + (60 * pip_size)  # 60 pip TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[வெற்றி] SL/TP மாற்றப்பட்டது!")
        print(f"  புதிய SL: {new_sl:.5f}")
        print(f"  புதிய TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Stop Loss-ஐ நீக்குதல்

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
        # SL-ஐ நீக்க 0 அமைத்தல்
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # SL-ஐ நீக்குதல்
            take_profit=0,   # 0 TP-ஐ நீக்கும் (வைத்திருக்க அதன் தற்போதைய மதிப்பை வழங்கவும்)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[வெற்றி] Stop Loss நீக்கப்பட்டது!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) pending order விலையை மாற்றுதல்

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
        # தற்போதைய விலையைப் பெறுதல்
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # புதிய BUY LIMIT விலை (தற்போதைய விலைக்குக் கீழே 15 pip)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Pending order-இன் ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # புதிய நுழைவு விலை
        )

        result = await account.order_modify(request)
        print(f"[வெற்றி] Pending order விலை {new_price:.5f}-ஆக புதுப்பிக்கப்பட்டது")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) trailing stop செயல்படுத்தல்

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
            # தற்போதைய விலையைப் பெறுதல்
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # புதிய SL-ஐக் கணக்கிடுதல்
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # புதிய SL அதிகமாக இருந்தால் மட்டுமே புதுப்பிக்கவும் (BUY-க்கு)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL புதுப்பிக்கப்பட்டது: {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # ஒவ்வொரு விநாடியும் சரிபார்க்கவும்

    except KeyboardInterrupt:
        print("\nTrailing stop நிறுத்தப்பட்டது")

    finally:
        await account.channel.close()

# விலைக்குப் பின்னால் 30 pip இடைவெளியில் trailing stop வைத்தல்
asyncio.run(trailing_stop(123456, 30))
```

### 6) break-even Stop Loss அமைத்தல்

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
        # position விவரங்களைப் பெறுதல்
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[பிழை] Position #{ticket} காணப்படவில்லை")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # pip-களில் profit, position-இன் திசையைப் பொறுத்தது
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # SL-ஐ breakeven நிலைக்கு நகர்த்துதல்
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # SL-ஐ நுழைவு விலையில் அமைத்தல்
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL நுழைவு விலைக்கு நகர்த்தப்பட்டது: {entry_price:.5f}")
            print(f"  தற்போதைய profit: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Profit {profit_pips:.1f} pip < தொடக்க அளவு {breakeven_trigger_pips} pip")

    finally:
        await account.channel.close()

# profit 20 pip-ஐ எட்டும்போது breakeven நிலைக்கு நகர்த்துதல்
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [OrderSend](./order_send.md) - position-களைத் திறத்தல்
* [OrderClose](./order_close.md) - position-களை மூடுதல்
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - position விவரங்களைப் பெறுதல்
