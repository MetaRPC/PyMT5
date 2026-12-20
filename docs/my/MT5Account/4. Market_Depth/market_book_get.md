# ဈေးကွက် အနက် ဒေတာ ယူခြင်း

> **တောင်းဆိုမှု:** စာရင်းသွင်းပြီးသား symbol ရဲ့ လက်ရှိ ဈေးကွက် အနက် (order book) ဒေတာ ယူ။

**API အချက်အလက်:**

* **Python API:** `MT5Account.market_book_get(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `MarketBookGet` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် မှာ ပါတဲ့ enum:** enum 1 ခု၊ ကိန်းသေ 4 ခု (ရလဒ် 1 ခု)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        symbol ရဲ့ လက်ရှိ DOM အချက်အလက် ယူတယ်။

        Returns:
            MarketBookGetData: symbol DOM ရဲ့ book entry စာရင်း။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
MarketBookGetRequest {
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

`MarketBookGetData` object ပြန်တယ်။

**MarketBookGetData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | order book အရာ စာရင်း           |

**MrpcMqlBookInfo အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | order အမျိုးအစား (enum)                   |
| `price`                | `double`  | ဈေး အဆင့်                          |
| `volume`               | `int64`   | lot နဲ့ ပမာဏ (အဟောင်း)              |
| `volume_real`          | `double`  | lot နဲ့ တကယ့် ပမာဏ                  |

---

## 🧱 ဆက်စပ် enum (proto က)

### `BookType`

`MrpcMqlBookInfo` ထဲ မှာ order book အရာ အမျိုးအစား ပြဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | ရောင်း order                           |
| `BOOK_TYPE_BUY`         | 1     | ဝယ် order                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | ဈေးကွက် ဈေး မှာ ရောင်း order           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | ဈေးကွက် ဈေး မှာ ဝယ် order            |

**Python မှာ သုံးပုံ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# enum တန်ဖိုး ယူ
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol တစ်ခု ရဲ့ လက်ရှိ Level 2 ဈေးကွက် ဒေတာ (order book) ကို ယူတယ်။
* **ဘာလို့ လိုသလဲ.** ဈေးကွက် အနက်၊ bid/ask ရနိုင်တဲ့ ပမာဏ၊ order စီးဆင်းမှု ကို သုံးသပ်ဖို့။
* **စာရင်းသွင်းမှု လိုတယ်.** အရင် `market_book_add` ခေါ်ရမယ်။

---

## 🎯 ရည်ရွယ်ချက်

လက်ရှိ DOM အခြေအနေ ယူဖို့ သုံးပါ:

* လက်ရှိ DOM အခြေအနေ ယူ
* bid/ask ရနိုင်တဲ့ ပမာဏ အဆင့် တွေ ကို သုံးသပ်
* order book အနက် ကို စောင့်ကြည့်
* အထောက်အပံ့/ခုခံ ဇုန် ရှာ
* ဈေး အဆင့် တစ်ခုချင်း ပမာဏ တွက်
* အကြီး order ရှာ (iceberg ရှာဖွေမှု)
* market microstructure သုံးသပ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [MarketBookGet - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_get_HOW.md)**

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **စာရင်းသွင်းမှု လိုတယ်:** ဒီ မက်သဒ် မခေါ်ခင် `market_book_add` ခေါ်ရမယ်။
* **ဒေတာ မရှိ:** DOM ဒေတာ မရှိရင် စာရင်း အလွတ် ပြန်တယ်။
* **broker က DOM:** broker တိုင်း DOM ဒေတာ မပေးဘူး။
* **ချက်ချင်း ရောက်လာတဲ့ လက်ရှိ အခြေအနေ:** တောင်းဆိုတဲ့ အချိန် က လက်ရှိ အခြေအနေ ကို ပြန်တယ်။
* **ပမာဏ အကွက်:** `volume` (int64) အစား `volume_real` (double) သုံးပါ။
* **ဈေး အဆင့်:** ဈေး အလိုက် စီထားတယ် (အကောင်းဆုံး bid/ask က အရင်)။

---

## 🔗 ဥပမာ

### 1) လက်ရှိ DOM ဒေတာ ယူခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # အရင် DOM စာရင်းသွင်း
        await account.market_book_add("EURUSD")

        # DOM ဒေတာ ယူ
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD Market Depth:")
        print(f"အဆင့် စုစုပေါင်း: {len(dom_data.mql_book_infos)}\n")

        print(f"{'အမျိုးအစား':<10} {'ဈေး':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # ပထမ အဆင့် 10 ပြ
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) bid/ask spread သုံးသပ်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

        if not dom_data.mql_book_infos:
            print(f"[WARNING] DOM အချက်အလက် မရနိုင်ဘူး {symbol}")
            return

        # buy နဲ့ sell order ခွဲ
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  အကောင်းဆုံး bid: {best_bid.price:.5f} (volume: {best_bid.volume_real:.2f})")
            print(f"  အကောင်းဆုံး ask: {best_ask.price:.5f} (volume: {best_ask.volume_real:.2f})")
            print(f"  spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) ရနိုင်တဲ့ ပမာဏ စုစုပေါင်း တွက်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        # ဘက် အလိုက် ပမာဏ စုစုပေါင်း တွက်
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM အဆင့် စုစုပေါင်း: {len(dom_data.mql_book_infos)}")
        print(f"  BUY ဘက် volume: {buy_volume:.2f} lots")
        print(f"  SELL ဘက် volume: {sell_volume:.2f} lots")
        print(f"  volume စုစုပေါင်း: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY ဘက် liquidity အားကောင်းတယ်")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL ဘက် liquidity အားကောင်းတယ်")
            else:
                print("  [SIGNAL] liquidity မျှနေတယ်")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) အထောက်အပံ့/ခုခံ အဆင့် ရှာခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - volume အမြင့်ဆုံး အဆင့်:\n")
        print(f"{'အဆင့်':<6} {'အမျိုးအစား':<10} {'ဈေး':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] volume အစုအဝေး ကြီးတွေ က support/resistance လို ဖြစ်နိုင်တယ်")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) DOM မညီမျှမှု စောင့်ကြည့်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """ပေးထားတဲ့ ကြာချိန် အတွက် DOM မညီမျှမှု စောင့်ကြည့်တယ်။"""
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
        print(f"[MONITORING] {symbol} DOM မညီမျှမှု {duration} စက္ကန့်\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # မညီမျှမှု တွက်
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # မျက်နှာပြင် ရှင်း
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM မညီမျှမှု ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nမညီမျှမှု: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] BUY ဖိအား အားကောင်းတယ်")
                elif imbalance < -20:
                    print("\n[SIGNAL] SELL ဖိအား အားကောင်းတယ်")
                else:
                    print("\n[SIGNAL] ဈေးကွက် မျှနေတယ်")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] စောင့်ကြည့်မှု ပြီးပြီ")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) ဈေး အလိုက် ပမာဏ (VAP) သုံးသပ်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        # ဈေး အုပ်စု အလိုက် ပမာဏ စု (ဥပမာ pip 5 အပိုင်း)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # ဈေး ကို အနီးဆုံး အုပ်စု ဆီ ညှိ
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # ဈေး အလိုက် စီ
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range} pip အုပ်စု)\n")
        print(f"{'ဈေး အကွာအဝေး':<20} {'Volume':<15} {'ဘား':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # ပထမ အုပ်စု 15 ပြ
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [MarketBookAdd](./market_book_add.md) - DOM အပ်ဒိတ် စာရင်းသွင်းခြင်း
* [MarketBookRelease](./market_book_release.md) - DOM က စာရင်းဖြုတ်ခြင်း
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - လက်ရှိ tick ဈေး ယူခြင်း
