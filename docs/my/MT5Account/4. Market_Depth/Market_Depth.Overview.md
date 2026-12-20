# MT5Account - ဈေးကွက် အနက် (DOM) - အကျဉ်းချုပ်

> ဈေးကွက် အနက် (DOM) ဒေတာ ကို စာရင်းသွင်း၊ ယူ၊ စီမံတယ်။ order book ကို စောင့်ကြည့်၊ ရနိုင်တဲ့ ပမာဏ ကို သုံးသပ်၊ bid/ask အဆင့် တွေ ကို ခြေရာခံတယ်။

## 📁 ဒီမှာ ဘာရှိလဲ

### DOM လုပ်ဆောင်ချက်

* **[market_book_add](./market_book_add.md)** - symbol တစ်ခု ရဲ့ DOM အပ်ဒိတ် ကို စာရင်းသွင်း။
* **[market_book_get](./market_book_get.md)** - လက်ရှိ DOM ဒေတာ ယူ။
* **[market_book_release](./market_book_release.md)** - DOM အပ်ဒိတ် က စာရင်းဖြုတ်။

---

## 📚 အဆင့်လိုက် သင်ခန်းစာ

**မှတ်ချက်:** DOM လုပ်ဆောင်ချက် အားလုံး က async မက်သဒ် ဖြစ်တယ်။ အသေးစိတ် ဥပမာ အတွက် မက်သဒ် စာမျက်နှာ တစ်ခုချင်း ကြည့်ပါ။

* **[market_book_add](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_add_HOW.md)** - စာရင်းသွင်း ဥပမာ
* **[market_book_get](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_get_HOW.md)** - DOM သုံးသပ် ပုံစံ
* **[market_book_release](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_release_HOW.md)** - အရင်းအမြစ် ရှင်း ဥပမာ

---

## 🧭 ရိုးရိုး ရှင်းပြချက်

* **market_book_add** -> Level 2 ဈေးကွက် ဒေတာ (order book) ကို **စာရင်းသွင်း**။
* **market_book_get** -> bid/ask အဆင့် ပါတဲ့ လက်ရှိ DOM အခြေအနေ ကို **ယူ**။
* **market_book_release** -> လုပ်ပြီးရင် **စာရင်းဖြုတ်** ပြီး အရင်းအမြစ် လွှတ်။

> မှတ်ထားရန်: **တစ်ကြိမ် စာရင်းသွင်း** ဖို့ `market_book_add`၊ **ထပ်ခါထပ်ခါ မေး** ဖို့ `market_book_get`၊ **ရှင်း** ဖို့ `market_book_release`။

---

## အမြန် ရွေး

| လိုချင်တာ | သုံးရန် | ပြန်လာတာ | အဓိက ထည့်သွင်းချက် |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| DOM အပ်ဒိတ် စာရင်းသွင်း | `market_book_add` | MarketBookAddData | symbol |
| လက်ရှိ order book အခြေအနေ ယူ | `market_book_get` | MarketBookGetData | symbol |
| DOM က စာရင်းဖြုတ် | `market_book_release` | MarketBookReleaseData | symbol |
| bid/ask ရနိုင်တဲ့ ပမာဏ သုံးသပ် | `market_book_get` | MarketBookGetData | symbol |
| order စီးဆင်းမှု စောင့်ကြည့် | `market_book_get` | MarketBookGetData | symbol (loop ထဲ) |
| အထောက်အပံ့/ခုခံ အဆင့် ရှာ | `market_book_get` | MarketBookGetData | symbol |

---

## ℹ️ ဆက်စပ် အချက် နဲ့ သတိထားရန်

* **broker က DOM:** broker တိုင်း DOM ဒေတာ မပေးဘူး — broker ကို စစ်ပါ။
* **စာရင်းသွင်းမှု လိုတယ်:** `market_book_get` မခေါ်ခင် `market_book_add` ခေါ်ရမယ်။
* **symbol ကို ရွေးထားရမယ်:** စာရင်းမသွင်းခင် symbol က Market Watch ထဲ မှာ ရှိရမယ်။
* **အမြဲ ဖြုတ်ပါ:** လုပ်ပြီးရင် အရင်းအမြစ် လွှတ်ဖို့ `market_book_release` ခေါ်ပါ။
* **ဒေတာ မရှိ:** DOM ဒေတာ မရှိရင် သို့မဟုတ် စာရင်းမသွင်းရသေးရင် စာရင်း အလွတ် ပြန်တယ်။
* **async မက်သဒ်:** DOM လုပ်ဆောင်ချက် အားလုံး က async — `await` သုံးပါ။
* **အလိုအလျောက် ပြန်ချိတ်:** မက်သဒ် အားလုံး မှာ `execute_with_reconnect` နဲ့ ပြန်ချိတ် ပါတယ်။
* **symbol တစ်ခုချင်း:** symbol တစ်ခုချင်း စာရင်းသွင်း/စာရင်းဖြုတ် ရတယ်။
* **အမျိုးအစား enum:** `MrpcMqlBookInfo` မှာ အမျိုးအစား 0 နဲ့ 2 = ရောင်း order၊ အမျိုးအစား 1 နဲ့ 3 = ဝယ် order။
* **ပမာဏ အကွက်:** `volume` (int64) အစား `volume_real` (double) သုံးပါ။
* **ချက်ချင်း ရောက်လာတဲ့ ဒေတာ:** DOM က ချက်ချင်း ရောက်လာတဲ့ အတိုင်း အပ်ဒိတ် ဖြစ်တယ်။ စောင့်ကြည့်ဖို့ `market_book_get` ကို ထပ်ခါထပ်ခါ ခေါ်ပါ။

---

## 🟢 အတိုဆုံး ကုဒ်

```python
import asyncio
from MetaRpcMT5 import MT5Account

# DOM စာရင်းသွင်း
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
        # EURUSD DOM စာရင်းသွင်း
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] subscribe လုပ်ပြီး EURUSD DOM")
        else:
            print(f"[FAILED] subscribe မလုပ်နိုင်ဘူး")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# DOM ဒေတာ ယူ
async def get_dom():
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
        # အရင် စာရင်းသွင်း
        await account.market_book_add("EURUSD")

        # DOM လက်ရှိ အခြေအနေ ယူ
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD မှာ {len(dom_data.mql_book_infos)} level")

        for entry in dom_data.mql_book_infos[:5]:  # ပထမ 5 ခု ပြ
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} volume: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# DOM က စာရင်းဖြုတ်
async def unsubscribe_dom():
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
        # စာရင်းသွင်း
        await account.market_book_add("EURUSD")

        # သုံးသပ်မှု လုပ်...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} level")

        # ပြီးရင် စာရင်းဖြုတ်
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM လွှတ်ပြီး")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# DOM လုပ်ငန်းစဉ် အပြည့်
async def dom_workflow():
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
        # 1. DOM စာရင်းသွင်း
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] subscribe မလုပ်နိုင်ဘူး {symbol}")
            return

        print(f"[1] subscribe လုပ်ပြီး {symbol} DOM")

        # 2. DOM ကို စက္ကန့် 10 စောင့်ကြည့်
        print(f"[2] DOM စောင့်ကြည့်နေတယ်...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # liquidity တွက်
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] အဆင့်: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. စာရင်းဖြုတ်
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM လွှတ်ပြီးပြီ")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# bid/ask spread သုံးသပ်
async def analyze_spread():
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

        # DOM စာရင်းသွင်းပြီး ဒေတာ ယူ
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # buy နဲ့ sell order ခွဲ
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  အကောင်းဆုံး bid: {best_bid.price:.5f}")
            print(f"  အကောင်းဆုံး ask: {best_ask.price:.5f}")
            print(f"  spread: {spread_pips:.1f} pips")

        # ရှင်း
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# symbol အများ စောင့်ကြည့်
async def monitor_multiple_symbols():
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
        # symbol အားလုံး စာရင်းသွင်း
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # symbol အားလုံး စောင့်ကြည့်
        print("\n[MONITORING] symbol အားလုံး ရဲ့ DOM:")

        for _ in range(5):  # 5 ခါ စောင့်ကြည့်
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} အဆင့်: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # symbol အားလုံး က စာရင်းဖြုတ်
        print("\n[RELEASING] subscribe အားလုံး...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# အလိုအလျောက် ရှင်းဖို့ context manager
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM subscribe ကို အလိုအလျောက် ရှင်းတဲ့ context manager။"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} ရဲ့ DOM ကို စာရင်းသွင်းလို့ မရဘူး")
        yield
    finally:
        await account.market_book_release(symbol)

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

    try:
        # ထွက်ရင် DOM အလိုအလျောက် ဖြုတ်ပြီး
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} level")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# အဓိက liquidity အဆင့် ရှာ
async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # ပမာဏ အများဆုံး အဆင့် 5 ရှာ
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - volume အများဆုံး အဆင့် 5 ခု:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # ရှင်း
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* **symbol:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - စာရင်းမသွင်းခင် symbol ကို Market Watch ထဲ ထည့်
* **ဈေး:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - လက်ရှိ tick ဈေး ယူ
* **stream:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - ချက်ချင်း ရောက်လာတဲ့ tick stream
