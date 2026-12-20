# ဈေးကွက် အနက် (DOM) စာရင်းသွင်းခြင်း

> **တောင်းဆိုမှု:** symbol တစ်ခု ရဲ့ ဈေးကွက် အနက် (order book) အပ်ဒိတ် ကို စာရင်းသွင်း။

**API အချက်အလက်:**

* **Python API:** `MT5Account.market_book_add(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `MarketBookAdd` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် မှာ ပါတဲ့ enum:** enum 0 ခု (boolean ရလဒ် ရိုးရိုး)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        symbol ရဲ့ DOM ကို ဖွင့်ပြီး update ကို subscribe လုပ်တယ်။

        Returns:
            MarketBookAddData: subscribe ရလဒ်။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | symbol အမည် (ဥပမာ "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | လုပ်ဆောင်ချက် အတွက် deadline (ထည့်စရာ မလို)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | တောင်းဆိုမှု ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို)        |

---

## ⬆️ ရလဒ်

`MarketBookAddData` object ပြန်တယ်။

**MarketBookAddData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | စာရင်းသွင်း အောင်မြင်ရင် True  |

---

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol တစ်ခု ရဲ့ Level 2 ဈေးကွက် ဒေတာ (order book) ကို စာရင်းသွင်းတယ်။
* **ဘာလို့ လိုသလဲ.** `market_book_get` နဲ့ DOM ဒေတာ မယူခင် ဒါ လိုတယ်။
* **တစ်ကြိမ် စာရင်းသွင်း.** symbol တစ်ခု ကို တစ်ကြိမ် ခေါ်ပြီး ဒေတာ ယူဖို့ `market_book_get` သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

DOM အပ်ဒိတ် စာရင်းသွင်းဖို့ သုံးပါ:

* ဈေးကွက် အနက် (DOM) အပ်ဒိတ် ကို စာရင်းသွင်း
* symbol တစ်ခု အတွက် Level 2 ဒေတာ ဖတ်ခွင့် ဖွင့်
* order book သုံးသပ်ဖို့ ပြင်
* bid/ask ရနိုင်တဲ့ ပမာဏ အဆင့် တွေ ကို စောင့်ကြည့်
* market microstructure ကို သုံးသပ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [market_book_add - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_add_HOW.md)**

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **စာရင်းသွင်းမှု လိုတယ်:** `market_book_get` မခေါ်ခင် ဒါ ကို ခေါ်ရမယ်။
* **symbol ကို ရွေးထားရမယ်:** စာရင်းမသွင်းခင် symbol က Market Watch ထဲ မှာ ရှိရမယ်။
* **broker က DOM:** broker တိုင်း DOM ဒေတာ မပေးဘူး။
* **အရင်းအမြစ် ရှင်း:** လုပ်ပြီးရင် စာရင်းဖြုတ်ဖို့ `market_book_release` ခေါ်ပါ။
* **စာရင်းသွင်း တစ်ကြိမ်:** symbol တစ်ခု ကို တစ်ကြိမ် ပဲ စာရင်းသွင်းရင် ရတယ်။
* **အောင်မြင်မှု စစ်:** `opened_successfully == True` ကို အမြဲ စစ်ပါ။

---

## 🔗 ဥပမာ

### 1) EURUSD အတွက် DOM စာရင်းသွင်းခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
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
        # DOM စာရင်းသွင်း
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] subscribe လုပ်ပြီး EURUSD DOM")
        else:
            print(f"[FAILED] DOM ကို subscribe မလုပ်နိုင်ဘူး")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) စာရင်းသွင်းပြီး အတည်ပြုခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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
        symbol = "EURUSD"

        # အရင် symbol ကို Market Watch ထဲ ရွေးထားရမယ်
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbol {symbol} Market Watch ထဲ ရွေးပြီး")

        # အခု DOM စာရင်းသွင်း
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] subscribe အောင်တယ် {symbol} DOM")

            # DOM ဒေတာ ယူပြီး အတည်ပြု
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM မှာ {len(dom_data.mql_book_infos)} level")
        else:
            print(f"[2] DOM subscribe မအောင်ဘူး")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) symbol အများ စာရင်းသွင်းခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM subscribe လုပ်ပြီး")
            else:
                print(f"[FAIL] {symbol} - subscribe မလုပ်နိုင်ဘူး")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) အမှား ကိုင်တွယ်ပြီး စာရင်းသွင်းခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # DOM စာရင်းသွင်း
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] subscribe လုပ်ပြီး {symbol} DOM")
            return True
        else:
            print(f"[WARNING] subscribe က false ပြန်တယ်")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] မမျှော်လင့်တဲ့ အမှား: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) broker က DOM ပေးမပေး စစ်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("symbol တွေ မှာ DOM ရှိမရှိ စစ်နေတယ်:\n")
        print(f"{'Symbol':<10} {'DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # DOM ဒေတာ ယူကြည့်
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'ရှိ ('+str(len(dom_data.mql_book_infos))+' level)':<15}")
                    else:
                        print(f"{symbol:<10} {'အချက်အလက် မရှိ':<15}")

                    # ရှင်း
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'မရှိ':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'အမှား':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) DOM စာရင်းသွင်းပြီး စောင့်ကြည့်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """ပေးထားတဲ့ ကြာချိန် အတွက် DOM ကို subscribe လုပ်ပြီး စောင့်ကြည့်တယ်။"""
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
        # DOM စာရင်းသွင်း
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] subscribe မလုပ်နိုင်ဘူး {symbol} DOM")
            return

        print(f"[SUBSCRIBED] စောင့်ကြည့်နေတယ် {symbol} DOM {duration} စက္ကန့်\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # DOM လက်ရှိ အခြေအနေ ယူ
            dom_data = await account.market_book_get(symbol)

            # မျက်နှာပြင် ရှင်း
            print("\033[2J\033[H")

            print(f"=== {symbol} Market Depth ===")
            print(f"အဆင့် စုစုပေါင်း: {len(dom_data.mql_book_infos)}\n")

            print(f"{'အမျိုးအစား':<10} {'ဈေး':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # ပထမ အဆင့် 10 ပြ
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # စက္ကန့် ခြား ပြီး အပ်ဒိတ်

        # ပြီးရင် စာရင်းဖြုတ်
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] စောင့်ကြည့်မှု ရပ်ပြီး {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [MarketBookGet](./market_book_get.md) - လက်ရှိ DOM ဒေတာ ယူခြင်း
* [MarketBookRelease](./market_book_release.md) - DOM က စာရင်းဖြုတ်ခြင်း
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - symbol ကို Market Watch ထဲ ထည့်ခြင်း
