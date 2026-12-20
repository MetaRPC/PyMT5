# order သို့မဟုတ် position ပြင်ခြင်း

> **တောင်းဆိုမှု:** order/position ရဲ့ Stop Loss၊ Take Profit၊ ဈေး၊ သို့မဟုတ် သက်တမ်း ကုန်ချိန် ပြင်။

**API အချက်အလက်:**

* **Python API:** `MT5Account.order_modify(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.TradingHelper`
* **proto သတ်မှတ်ချက်:** `OrderModify` (`mt5-term-api-trading-helper.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် ထဲ က enum:** enum 1 ခု၊ ကိန်းသေ 4 ခု (ထည့်သွင်း 1)

### RPC

* **service:** `mt5_term_api.TradingHelper`
* **မက်သဒ်:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 အဓိက အချက်

* **ဘာလဲ.** ရှိပြီး order/position ရဲ့ SL/TP၊ ဈေး၊ သို့မဟုတ် သက်တမ်း ကုန်ချိန် ပြင်တယ်။
* **ဘာလို့ လိုသလဲ.** အန္တရာယ် စီမံ အဆင့် ဒါမှမဟုတ် စောင့်နေတဲ့ order ပါရာမီတာ ပြင်ဖို့။
* **သုည သတ်မှတ်.** SL သို့မဟုတ် TP ဖယ်ဖို့ 0 သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* Stop Loss အဆင့် ထည့် သို့မဟုတ် ပြင်
* Take Profit အဆင့် ထည့် သို့မဟုတ် ပြင်
* စောင့်နေတဲ့ order ဈေး ပြောင်း
* order သက်တမ်း ကုန်ချိန် ပြင်
* trailing stop ပြင်
* SL/TP ဖယ် (0 သတ်မှတ်)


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
        ရှိပြီးသား order သို့မဟုတ် position ကို async ပြင်တယ်။

        Returns:
            OrderModifyData: ပြင်ပြီးသား order/deal အချက်အလက် ပါတဲ့ အဖြေ။
        """
```

**တောင်းဆိုမှု စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | ပြင် တောင်းဆိုမှု (အပေါ်က အကွက် တွေ ကို ကြည့်) |
| `deadline`           | `Optional[datetime]`           | လုပ်ဆောင်ချက် အတွက် deadline (ထည့်စရာ မလို) |
| `cancellation_event` | `Optional[asyncio.Event]`      | တောင်းဆိုမှု ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

---

## ⬆️ ရလဒ်

`OrderModifyData` object ပြန်တယ်။

**OrderModifyData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | ပြန်ကုဒ် (10009 = အောင်မြင်) |
| `returned_string_code`        | `string`  | စာသား ပြန်ကုဒ် |
| `returned_code_description`   | `string`  | ပြန်ကုဒ် ဖော်ပြချက် |
| `deal`                        | `uint64`  | deal ticket (လုပ်ဆောင်ပြီးရင်) |
| `order`                       | `uint64`  | order ticket |
| `volume`                      | `double`  | ပမာဏ |
| `price`                       | `double`  | လုပ်ဆောင် ဈေး |
| `bid`                         | `double`  | လက်ရှိ bid ဈေး |
| `ask`                         | `double`  | လက်ရှိ ask ဈေး |
| `comment`                     | `string`  | broker မှတ်ချက် |
| `request_id`                  | `uint64`  | တောင်းဆိုမှု ID |
| `ret_code_external`           | `uint32`  | ပြင်ပ ပြန်ကုဒ် |

---

## 🧱 ဆက်စပ် enum (proto က)

### `TMT5_ENUM_ORDER_TYPE_TIME`

`OrderModifyRequest` မှာ သက်တမ်း ကုန် အမျိုးအစား သတ်မှတ်ဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | ပယ်တဲ့အထိ အကျုံးဝင် |
| `TMT5_ORDER_TIME_DAY`           | 1     | လက်ရှိ အရောင်းအဝယ် နေ့ ကုန်တဲ့အထိ |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | သတ်မှတ် ရက် အထိ |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | သတ်မှတ် နေ့ အထိ |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum တန်ဖိုး ယူ
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OrderModify - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **သုည ဆိုရင် ဖယ်:** ဖယ်ဖို့ `stop_loss=0` သို့မဟုတ် `take_profit=0` သတ်မှတ်ပါ။
* **အဆင့် တစ်ခု ချန်:** 0 က အဆင့် ကို ဖယ်လို့၊ တစ်ခု ပြင်ပြီး ကျန်တစ်ခု ချန်ချင်ရင် ချန်မယ့် တန်ဖိုး လက်ရှိ ကို ပြန်ပို့ပါ (`opened_orders().position_infos` ကနေ ဖတ်ပါ)။
* **ticket:** position အတွက် position ticket သုံးပါ။ စောင့်နေတဲ့ order အတွက် order ticket သုံးပါ။ `order_send` က `deal` က သူ့ချည်း position ticket မဟုတ်။
* **စောင့်နေတဲ့ order:** စောင့်နေတဲ့ order ရဲ့ ဈေး နဲ့ သက်တမ်း ကုန်ချိန် ပြင်နိုင်တယ်။
* **market position:** market position အတွက် SL/TP ပဲ ပြင်နိုင်တယ်။
* **အနည်းဆုံး အကွာ:** broker က SL/TP အတွက် လက်ရှိ ဈေး ကနေ အနည်းဆုံး အကွာ ကို ကန့်သတ်တယ်။
* **freeze level:** ဈေး နဲ့ အရမ်းနီးတဲ့ order ကို ပြင်လို့ မရ (broker သတ်မှတ်ချက်)။

---

## 🔗 ဥပမာ

### 1) position မှာ Stop Loss ထည့်ခြင်း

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
        # လက်ရှိ ဈေး ယူ
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # လက်ရှိ ဈေး အောက် pip 50 မှာ SL ထား
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # SL ထည့်ဖို့ position ပြင်
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 ဆိုရင် TP ဖယ် (ထားချင်ရင် လက်ရှိ တန်ဖိုး ပြန်ပေး)
            price=0         # market position မှာ မသုံး
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL ကို {sl_price:.5f} မှာ ထည့်ပြီး")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) SL နဲ့ TP နှစ်ခုလုံး ပြင်ခြင်း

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
        # လက်ရှိ ဈေး ယူ
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL pip 30
        new_tp = current_bid + (60 * pip_size)  # TP pip 60 (R:R 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP ပြင်ပြီး!")
        print(f"  SL အသစ်: {new_sl:.5f}")
        print(f"  TP အသစ်: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Stop Loss ဖယ်ခြင်း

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
        # SL ဖယ်ဖို့ 0 ထား
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # SL ဖယ်
            take_profit=0,   # 0 ဆိုရင် TP ဖယ် (ထားချင်ရင် လက်ရှိ တန်ဖိုး ပြန်ပေး)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL ဖယ်ပြီး!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) စောင့်နေတဲ့ order ဈေး ပြင်ခြင်း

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
        # လက်ရှိ ဈေး ယူ
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # BUY LIMIT ဈေး အသစ် (လက်ရှိ အောက် pip 15)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # စောင့်နေတဲ့ order ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # ဝင်ဈေး အသစ်
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] pending order ဈေး ပြင်ပြီး {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) trailing stop အကောင်အထည်ဖော်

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
            # လက်ရှိ ဈေး ယူ
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # SL အသစ် တွက်
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # SL အသစ် က ပိုမြင့်မှ ပြင် (BUY အတွက်)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL ပြင်ပြီး {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # စက္ကန့် ခြား ပြီး စစ်

    except KeyboardInterrupt:
        print("\ntrailing stop ရပ်ပြီး")

    finally:
        await account.channel.close()

# ဈေး နောက် pip 30 မှာ trailing stop
asyncio.run(trailing_stop(123456, 30))
```

### 6) အရင်းရောက် SL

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
        # position အသေးစိတ် ယူ
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Position #{ticket} မတွေ့ဘူး")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # pip အမြတ် က position ဦးတည်ချက် ပေါ် မူတည်တယ်
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # SL ကို အရင်းရောက် ဈေး ဆီ ရွှေ့
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # SL ကို ဝင်ဈေး မှာ ထား
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL ကို ဝင်ဈေး ဆီ ရွှေ့ပြီး {entry_price:.5f}")
            print(f"  လက်ရှိ အမြတ်: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] အမြတ် {profit_pips:.1f} pip < အစပျိုး {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# အမြတ် pip 20 ရောက်ရင် အရင်းရောက် ဆီ ရွှေ့
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [OrderSend](./order_send.md) - position ဖွင့်
* [OrderClose](./order_close.md) - position ပိတ်
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - position အသေးစိတ် ယူ
