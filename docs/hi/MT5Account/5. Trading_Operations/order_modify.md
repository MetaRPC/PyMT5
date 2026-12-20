# order या position में बदलाव करें

> **Request:** किसी order/position का Stop Loss, Take Profit, price या expiration बदलें।

**API जानकारी:**

* **Python API:** `MT5Account.order_modify(...)` (में परिभाषित `package/MetaRpcMT5/mt5_account.py`)
* **gRPC सेवा:** `mt5_term_api.TradingHelper`
* **Proto परिभाषा:** `OrderModify` (में परिभाषित `mt5-term-api-trading-helper.proto`)
* **इस method में enums:** 1 enum जिसमें 4 constants हैं (1 input)

### RPC

* **सेवा:** `mt5_term_api.TradingHelper`
* **विधि:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **बनाया गया low-level client:** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 मुख्य बातें

* **यह क्या करता है।** मौजूदा order/position का SL/TP, price या expiration बदलता है।
* **यह क्यों उपयोगी है।** risk management के स्तर या pending order के parameters बदलने के लिए।
* **हटाने के लिए 0 दें।** SL या TP हटाने के लिए 0 का उपयोग करें।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* Stop Loss levels जोड़ने या बदलने के लिए
* Take Profit levels जोड़ने या बदलने के लिए
* pending order का price बदलने के लिए
* order की expiration time बदलने के लिए
* trailing stop समायोजित करने के लिए
* SL/TP हटाने के लिए (0 दें)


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
        Modifies an existing order or position asynchronously.

        Returns:
            OrderModifyData: Response containing updated order/deal info.
        """
```

**Request का message:**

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

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | बदलाव की request (ऊपर दिए fields देखें)       |
| `deadline`           | `Optional[datetime]`           | operation की समय-सीमा (वैकल्पिक)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | request रद्द करने का event (वैकल्पिक)        |

---

## ⬆️ आउटपुट

`OrderModifyData` object लौटाता है।

**OrderModifyData के fields:**

| फ़ील्ड                         | प्रकार      | विवरण                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | return code (10009 = सफल)        |
| `returned_string_code`        | `string`  | text के रूप में return code                   |
| `returned_code_description`   | `string`  | विवरण of return code           |
| `deal`                        | `uint64`  | execute होने पर deal ticket            |
| `order`                       | `uint64`  | order ticket                         |
| `volume`                      | `double`  | volume                               |
| `price`                       | `double`  | execution price                      |
| `bid`                         | `double`  | मौजूदा Bid price                    |
| `ask`                         | `double`  | मौजूदा Ask price                    |
| `comment`                     | `string`  | broker का comment                       |
| `request_id`                  | `uint64`  | request ID                           |
| `ret_code_external`           | `uint32`  | बाहरी return code                 |

---

## 🧱 संबंधित enums (proto से)

### `TMT5_ENUM_ORDER_TYPE_TIME`

expiration time का type बताने के लिए `OrderModifyRequest` में उपयोग किया जाता है।

| Constant Name                   | Value | विवरण                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | रद्द किए जाने तक मान्य                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | मौजूदा trading day के अंत तक मान्य        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | निर्धारित तारीख तक मान्य             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | निर्धारित दिन तक मान्य              |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum मान प्राप्त करें
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OrderModify - यह कैसे काम करता है](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से सुरक्षा और `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **हटाने के लिए 0 दें:** SL हटाने के लिए `stop_loss=0` और TP हटाने के लिए `take_profit=0` रखें।
* **दूसरा level बनाए रखें:** 0 देने से level हट जाता है। एक level बदलते हुए दूसरे को बनाए रखने के लिए, जिस level को रखना है उसका मौजूदा value दोबारा भेजें (`opened_orders().position_infos` से पढ़ें)।
* **Tickets:** position के लिए position ticket और pending order के लिए order ticket इस्तेमाल करें। `order_send` से मिला `deal` अपने-आप में position ticket नहीं है।
* **Pending orders:** pending order का price और expiration बदला जा सकता है।
* **Market positions:** market positions में केवल SL/TP बदला जा सकता है।
* **न्यूनतम दूरी:** broker, SL/TP और मौजूदा price के बीच न्यूनतम दूरी लागू करता है।
* **Freeze level:** market price के बहुत करीब होने पर order नहीं बदला जा सकता (यह broker की setting है)।

---

## 🔗 उपयोग के उदाहरण

### 1) Position में Stop Loss जोड़ना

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
        # मौजूदा price प्राप्त करें
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # SL को मौजूदा price से 50 pips नीचे सेट करें
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # SL जोड़ने के लिए position संशोधित करें
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 removes the TP (to keep it, pass its current value)
            price=0         # Not used for market positions
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss यहाँ जोड़ा गया: {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) SL और TP दोनों बदलना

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
        # मौजूदा price प्राप्त करें
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP संशोधित हो गया!")
        print(f"  नया SL: {new_sl:.5f}")
        print(f"  नया TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Stop Loss हटाना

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
        # हटाने के लिए SL को 0 पर सेट करें
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Remove SL
            take_profit=0,   # 0 removes the TP (to keep it, pass its current value)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss हटा दिया गया!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Pending order की price बदलना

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
        # मौजूदा price प्राप्त करें
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # नई BUY LIMIT price (मौजूदा price से 15 pips नीचे)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Pending order ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # New entry price
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Pending order की price बदलकर यह कर दी गई: {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Trailing stop लागू करना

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
            # मौजूदा price प्राप्त करें
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # नया SL निकालें
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # केवल तभी update करें जब नया SL अधिक हो (BUY के लिए)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL बदलकर यह किया गया: {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Check every second

    except KeyboardInterrupt:
        print("\nTrailing stop रोक दिया गया")

    finally:
        await account.channel.close()

# मौजूदा price से 30 pips पीछे trailing stop लगाएँ
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop Loss को break-even पर लाएँ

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
        # position का विवरण प्राप्त करें
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] ticket #{ticket} वाली position नहीं मिली")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # pips में profit, position की दिशा पर निर्भर करता है
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # SL को breakeven पर ले जाएँ
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Set SL to entry price
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL को entry price पर ले जाया गया: {entry_price:.5f}")
            print(f"  मौजूदा profit: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] profit {profit_pips:.1f} pips है; यह {breakeven_trigger_pips} pips के trigger से कम है")

    finally:
        await account.channel.close()

# profit 20 pips होने पर SL को breakeven पर ले जाएँ
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 यह भी देखें

* [OrderSend](./order_send.md) - positions खोलें
* [OrderClose](./order_close.md) - positions बंद करें
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - position की जानकारी देखें
