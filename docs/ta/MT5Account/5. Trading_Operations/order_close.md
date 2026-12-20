# Position-ஐ மூடுதல் அல்லது order-ஐ நீக்குதல்

> ஒரு திறந்த வர்த்தக நிலையை மூடலாம் அல்லது நிலுவை ஆர்டரை ரத்து செய்யலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.order_close(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.TradingHelper`
* **Protobuf வரையறை:** `OrderClose` (`mt5-term-api-trading-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் உள்ள enum-கள்:** 3 constant-களைக் கொண்ட 1 enum (1 வெளியீடு)

### RPC

* **Service:** `mt5_term_api.TradingHelper`
* **Method:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** திறந்த வர்த்தக நிலைகளை மூடுகிறது அல்லது நிலுவை ஆர்டர்களை ரத்து செய்கிறது.
* **எதற்கு?** position-களிலிருந்து வெளியேற அல்லது pending order-களை ரத்து செய்ய.
* **பகுதி மூடல்.** பகுதியளவில் மூட position volume-ஐவிடக் குறைவான volume அமைக்கவும்; முழுவதையும் மூட 0 அமைக்கவும்.

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* market position-களை முழுமையாகவோ பகுதியளவிலோ மூடுதல்
* pending order-களை நீக்குதல்
* நட்டத்தில் உள்ள position-களிலிருந்து விரைவாக வெளியேறுதல்
* லாபத்தில் உள்ள position-களில் லாபத்தைப் பெறுதல்
* நிறைவேறாத pending order-களை ரத்து செய்தல்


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
        Market அல்லது pending order-ஐ asynchronous-ஆக மூடுகிறது.

        திருப்பும் மதிப்பு:
            OrderCloseData: மூடப்பட்டதன் முடிவும் return codes-உம்.
        """
```

**Request செய்தி:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 உள்ளீடு

| அளவுரு                | வகை                           | விளக்கம்                                      |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | மூடும் request (மேலுள்ள புலங்களைப் பார்க்கவும்) |
| `deadline`           | `Optional[datetime]`           | செயல்பாட்டிற்கான deadline (விருப்பமானது)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | கோரிக்கையை ரத்து செய்யும் நிகழ்வு (விருப்பம்)        |

---

## ⬆️ வெளியீடு

`OrderCloseData` object-ஐ வழங்குகிறது.

**OrderCloseData புலங்கள்:**

| புலம்                         | வகை      | விளக்கம்                               |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | return code (10009 = வெற்றி)        |
| `returned_string_code`        | `string`  | உரை வடிவிலான முடிவுக் குறியீடு                   |
| `returned_code_description`   | `string`  | return code-க்கான விளக்கம்           |
| `close_mode`                  | `int32`   | பயன்படுத்தப்படும் close mode                      |

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

### `MRPC_ORDER_CLOSE_MODE`

மூடும் முறையைக் குறிக்க `OrderCloseData`-இல் பயன்படுத்தப்படுகிறது.

| மாறிலியின் பெய                      | மதிப்பு | விளக்கம்                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | முழு position-ஐ மூடுதல்                  |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | position-ஐப் பகுதியளவில் மூடுதல்               |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | pending order-ஐ நீக்குதல்                |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum மதிப்புகளை அணுகுதல்
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OrderClose - செயல்படும் விதம்](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **Return code:** வெற்றியை உறுதிப்படுத்த `returned_code == 10009` என்பதை எப்போதும் சரிபார்க்கவும்.
* **Close all:** முழு position-ஐ மூட `volume = 0` அமைக்கவும்.
* **Partial close:** பகுதியளவில் மூட வேண்டிய அளவுக்கு `volume` அமைக்கவும்.
* **Slippage:** விலை மாற்றத்திற்கு இடமளிக்க market position-களுக்கு பொருத்தமான slippage அமைக்கவும்.
* **நிலுவையில் உள்ள orders:** pending order-களை மூடும்போது slippage கணக்கில் எடுத்துக்கொள்ளப்படாது.
* **Ticket:** **position**-ஐ மூட அதன் position ticket-ஐ (`opened_orders().position_infos`) பயன்படுத்தவும்; **pending order**-ஐ நீக்க அதன் order ticket-ஐ (`opened_orders().opened_orders`) பயன்படுத்தவும். `order_send` வழங்கும் `deal`-ஐப் பயன்படுத்த வேண்டாம்.
  
---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) முழு position-ஐ மூடுதல்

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
        # ticket 123456 கொண்ட position-ஐ மூடுதல்
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = அனைத்தையும் மூடுதல்
            slippage=20  # அதிகபட்ச slippage 20 points
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[வெற்றி] Position மூடப்பட்டது!")
            print(f"  முறை: {result.close_mode}")
        else:
            print(f"[தோல்வி] குறியீடு: {result.returned_code}")
            print(f"  விளக்கம்: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) திறந்திருக்கும் எல்லா position-களையும் மூடுதல்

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
        # திறந்திருக்கும் எல்லா position-களையும் பெறுதல்
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # ஒவ்வொரு position-ஐயும் மூடுதல்
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # அனைத்தையும் மூடுதல்
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[மூடப்பட்டது] Position #{position.ticket}")
            else:
                failed_count += 1
                print(f"[தோல்வி] Position #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] மூடப்பட்டது: {closed_count}, தோல்வி: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) position-ஐ பகுதியளவில் மூடுதல்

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
        # 0.10 lot position-இல் பாதியை மூடுதல்
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # 0.05 lot-ஐ மூடுதல்
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[வெற்றி] பகுதி மூடல் செயல்படுத்தப்பட்டது!")
            print(f"  மூடிய volume: 0.05 lots")
            print(f"  மீதம்: 0.05 lots")
        else:
            print(f"[தோல்வி] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) pending order-ஐ நீக்குதல்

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
        # pending order-ஐ நீக்குதல்
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # pending order-களுக்கு slippage பயன்படுத்தப்படாது
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[வெற்றி] Pending order நீக்கப்பட்டது!")
        else:
            print(f"[தோல்வி] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) position-களை மூடுதல் by symbol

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
        # திறந்திருக்கும் எல்லா position-களையும் பெறுதல்
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # position-களை மூடுதல் for specific symbol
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
                    print(f"[மூடப்பட்டது] {symbol} position #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[தோல்வி] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Closed: {len(closed)}, தோல்வி: {len(failed)}")

    finally:
        await account.channel.close()

# EURUSD-இன் எல்லா position-களையும் மூடுதல்
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) மீண்டும் முயற்சி மற்றும் error-handling உடன் மூடுதல்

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
            print(f"[முயற்சி {attempt}/{max_retries}]")
            # close request-ஐ (மீண்டும்) அனுப்புவதற்கு முன் position இன்னும் திறந்துள்ளதா என உறுதிப்படுத்தவும்
            # (ஏற்கனவே மூடப்பட்ட அல்லது காலாவதியான ticket-ஐப் பயன்படுத்துவதைத் தவிர்க்கிறது.)
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Position #{ticket} இனி திறந்த நிலையில் இல்லை; மூட வேண்டியதில்லை.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # retry செய்யும்போது அதிக slippage-ஐ அனுமதித்தல்
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[வெற்றி] முயற்சி எண் {attempt}-இல் Position மூடப்பட்டது!")
                    return True
                else:
                    print(f"[தோல்வி] குறியீடு: {result.returned_code}")
                    print(f"  விளக்கம்: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  1 விநாடியில் மீண்டும் முயற்சிக்கிறது...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[பிழை] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] {max_retries} முயற்சிகளுக்குப் பிறகும் position-ஐ மூட முடியவில்லை")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [OrderSend](./order_send.md) - position-களைத் திறத்தல்
* [OrderModify](./order_modify.md) - position/order-களை மாற்றுதல்
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - திறந்திருக்கும் position-களைப் பெறுதல்
