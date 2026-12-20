# position သို့မဟုတ် order ပိတ်ခြင်း

> **တောင်းဆိုမှု:** market position ပိတ်၊ သို့မဟုတ် စောင့်နေတဲ့ order ဖျက်။

**API အချက်အလက်:**

* **Python API:** `MT5Account.order_close(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.TradingHelper`
* **proto သတ်မှတ်ချက်:** `OrderClose` (`mt5-term-api-trading-helper.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် ထဲ က enum:** enum 1 ခု၊ ကိန်းသေ 3 ခု (ထုတ် 1)

### RPC

* **service:** `mt5_term_api.TradingHelper`
* **မက်သဒ်:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 အဓိက အချက်

* **ဘာလဲ.** market position ပိတ်တယ်၊ သို့မဟုတ် စောင့်နေတဲ့ order ဖျက်တယ်။
* **ဘာလို့ လိုသလဲ.** position က ထွက်ဖို့၊ သို့မဟုတ် စောင့်နေတဲ့ order ပယ်ဖို့။
* **တစ်စိတ် ပိတ်.** volume ကို position ပမာဏ ထက် နည်းအောင် သတ်မှတ်ရင် တစ်စိတ် ပိတ်တယ်။ 0 ဆိုရင် အားလုံး ပိတ်တယ်။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* market position ကို အပြည့် သို့မဟုတ် တစ်စိတ် ပိတ်
* စောင့်နေတဲ့ order ဖျက်
* အရှုံး position က မြန်မြန် ထွက်
* အမြတ် position မှာ အမြတ် ယူ
* မပြည့်သေးတဲ့ စောင့်နေတဲ့ order ပယ်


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
        market order သို့မဟုတ် pending order ကို async ပိတ်တယ်။

        Returns:
            OrderCloseData: ပိတ်တဲ့ ရလဒ် နဲ့ return code။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | ပိတ် တောင်းဆိုမှု (အပေါ်က အကွက် တွေ ကို ကြည့်) |
| `deadline`           | `Optional[datetime]`           | လုပ်ဆောင်ချက် အတွက် deadline (ထည့်စရာ မလို) |
| `cancellation_event` | `Optional[asyncio.Event]`      | တောင်းဆိုမှု ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

---

## ⬆️ ရလဒ်

`OrderCloseData` object ပြန်တယ်။

**OrderCloseData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | ပြန်ကုဒ် (10009 = အောင်မြင်) |
| `returned_string_code`        | `string`  | စာသား ပြန်ကုဒ် |
| `returned_code_description`   | `string`  | ပြန်ကုဒ် ဖော်ပြချက် |
| `close_mode`                  | `int32`   | သုံးခဲ့တဲ့ ပိတ် ပုံစံ |

---

## 🧱 ဆက်စပ် enum (proto က)

### `MRPC_ORDER_CLOSE_MODE`

`OrderCloseData` မှာ ပိတ် ပုံစံ ပြဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | position အပြည့် ပိတ် |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | position တစ်စိတ် ပိတ် |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | စောင့်နေတဲ့ order ဖယ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum တန်ဖိုး ယူ
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OrderClose - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပြန်ကုဒ်:** အောင်မြင်ကြောင်း စစ်ဖို့ `returned_code == 10009` ကို အမြဲ စစ်ပါ။
* **အပြည့် ပိတ်:** position အပြည့် ပိတ်ဖို့ `volume = 0` သတ်မှတ်ပါ။
* **တစ်စိတ် ပိတ်:** တစ်စိတ် ပိတ်ဖို့ `volume` ကို ပမာဏ တိတိ သတ်မှတ်ပါ။
* **slippage:** ဈေး ရွေ့နိုင်အောင် market position အတွက် slippage သင့်တော်အောင် သတ်မှတ်ပါ။
* **စောင့်နေတဲ့ order:** စောင့်နေတဲ့ order ပိတ်တဲ့အခါ slippage ကို လျစ်လျူရှုတယ်။
* **ticket နံပါတ်:** **position** ပိတ်ဖို့ position ticket သုံးပါ (`opened_orders().position_infos`)။ **စောင့်နေတဲ့ order** ဖျက်ဖို့ order ticket သုံးပါ (`opened_orders().opened_orders`)။ ဒါ က `order_send` က `deal` မဟုတ်။
  
---

## 🔗 ဥပမာ

### 1) position အပြည့် ပိတ်ခြင်း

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
        # ticket 123456 position ပိတ်
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = အားလုံး ပိတ်
            slippage=20  # slippage အများဆုံး point 20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] position ပိတ်ပြီးပြီ!")
            print(f"  mode: {result.close_mode}")
        else:
            print(f"[FAILED] code: {result.returned_code}")
            print(f"  ဖော်ပြချက်: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) ဖွင့်ထားတဲ့ position အားလုံး ပိတ်ခြင်း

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
        # ဖွင့်ထားတဲ့ position အားလုံး ယူ
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # position တစ်ခုချင်း ပိတ်
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # အားလုံး ပိတ်
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Position #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Position #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] ပိတ်ပြီး: {closed_count}, မအောင်ဘူး: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) position တစ်စိတ် ပိတ်ခြင်း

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
        # 0.10 lot position ရဲ့ တစ်ဝက် ပိတ်
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # 0.05 lot ပိတ်
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] တစ်စိတ်တစ်ပိုင်း ပိတ်ပြီး!")
            print(f"  ပိတ်ထားတဲ့ volume: 0.05 lots")
            print(f"  ကျန်တာ: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) စောင့်နေတဲ့ order ဖျက်ခြင်း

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
        # စောင့်နေတဲ့ order ဖျက်
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # စောင့်နေတဲ့ order မှာ slippage မသုံး
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] pending order ဖျက်ပြီး!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) symbol အလိုက် position ပိတ်ခြင်း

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
        # ဖွင့်ထားတဲ့ position အားလုံး ယူ
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # symbol အလိုက် position ပိတ်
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
                    print(f"[CLOSED] {symbol} position #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] ပိတ်ပြီး: {len(closed)}, မအောင်ဘူး: {len(failed)}")

    finally:
        await account.channel.close()

# EURUSD position အားလုံး ပိတ်
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) ပြန်ကြိုးစား နဲ့ အမှား ကိုင်တွယ် ပြီး ပိတ်ခြင်း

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
            print(f"[ကြိုးစားချက် {attempt}/{max_retries}]")
            # ပိတ် တာ ပြန်မတင်ခင်၊ position ဖွင့်ထားသေးလား အရင် အတည်ပြု
            # (ပိတ်ပြီးသား ဒါမှမဟုတ် ဟောင်းနေတဲ့ ticket ကနေ ကာကွယ်တယ်)။
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Position #{ticket} မဖွင့်တော့ဘူး။ ပိတ်စရာ မရှိဘူး။")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # ပြန်ကြိုးစား ရင် slippage ပိုပေး
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] position ပိတ်ပြီးပြီ ကြိုးစားချက် {attempt}!")
                    return True
                else:
                    print(f"[FAILED] code: {result.returned_code}")
                    print(f"  ဖော်ပြချက်: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  ၁ စက္ကန့် နေရင် ပြန်ကြိုးစားမယ်...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] position ပိတ်ဖို့ မအောင်ဘူး {max_retries} ကြိုးစားချက်")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [OrderSend](./order_send.md) - position ဖွင့်
* [OrderModify](./order_modify.md) - position/order ပြင်
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ဖွင့်ထားတဲ့ position ယူ
