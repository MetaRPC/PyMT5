# ဈေးကွက် အနက် က စာရင်းဖြုတ်ခြင်း

> **တောင်းဆိုမှု:** symbol တစ်ခု ရဲ့ ဈေးကွက် အနက် (order book) အပ်ဒိတ် က စာရင်းဖြုတ်။

**API အချက်အလက်:**

* **Python API:** `MT5Account.market_book_release(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **proto သတ်မှတ်ချက်:** `MarketBookRelease` (`mt5-term-api-market-info.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် မှာ ပါတဲ့ enum:** enum 0 ခု (boolean ရလဒ် ရိုးရိုး)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **မက်သဒ်:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        symbol ရဲ့ DOM ကို ပိတ်ပြီး update ကနေ unsubscribe လုပ်တယ်။

        Returns:
            MarketBookReleaseData: unsubscribe ရလဒ်။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
MarketBookReleaseRequest {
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

`MarketBookReleaseData` object ပြန်တယ်။

**MarketBookReleaseData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | စာရင်းဖြုတ် အောင်မြင်ရင် True|

---

## 💬 အဓိက အချက်

* **ဘာလဲ.** symbol တစ်ခု ရဲ့ Level 2 ဈေးကွက် ဒေတာ (order book) က စာရင်းဖြုတ်တယ်။
* **ဘာလို့ လိုသလဲ.** မလိုတော့ရင် အရင်းအမြစ် ရှင်းပြီး DOM အပ်ဒိတ် လက်ခံတာ ရပ်ဖို့။
* **ကောင်းတဲ့ အလေ့အကျင့်.** DOM စောင့်ကြည့်ပြီးရင် အရင်းအမြစ် လွှတ်ဖို့ အမြဲ ခေါ်ပါ။

---

## 🎯 ရည်ရွယ်ချက်

DOM အပ်ဒိတ် က စာရင်းဖြုတ်ဖို့ သုံးပါ:

* DOM အပ်ဒိတ် က စာရင်းဖြုတ်
* စနစ် အရင်းအမြစ် လွှတ်
* DOM သုံးသပ်ပြီးရင် ရှင်း
* ဈေးကွက် အနက် စောင့်ကြည့်မှု ရပ်
* စာရင်းသွင်း သက်တမ်း စီမံ
* ကွန်ရက် သုံးစွဲမှု လျှော့

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [MarketBookRelease - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_release_HOW.md)**

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **အရင်းအမြစ် ရှင်း:** DOM စောင့်ကြည့်ပြီးရင် ဒါ ကို အမြဲ ခေါ်ပါ။
* **စာရင်းမသွင်းရသေးရင် အမှား မတက်:** လက်ရှိ စာရင်းမသွင်းထားရင်တောင် ခေါ်လို့ အန္တရာယ် မရှိ။
* **symbol တစ်ခုချင်း:** symbol တစ်ခုချင်း ဖြုတ်ရတယ်။
* **အတွဲ:** `market_book_add` တိုင်း မှာ ကိုက်ညီတဲ့ `market_book_release` ရှိသင့်တယ်။
* **session ရှင်း:** စာရင်းသွင်းမှု က အတိအကျ ဖြုတ်တဲ့အထိ သို့မဟုတ် session ပြီးတဲ့အထိ ကျန်နေတယ်။
* **အောင်မြင်မှု စစ်:** `closed_successfully == True` ကို အမြဲ စစ်ပါ။

---

## 🔗 ဥပမာ

### 1) အခြေခံ စာရင်းဖြုတ်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        symbol = "EURUSD"

        # DOM စာရင်းသွင်း
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # သုံးသပ်မှု လုပ်...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM အဆင့်")

        # ပြီးရင် စာရင်းဖြုတ်
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM လွှတ်ပြီး")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) context manager ပုံစံ

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM subscribe ကို အလိုအလျောက် ရှင်းတဲ့ context manager။"""
    try:
        # စာရင်းသွင်း
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} ရဲ့ DOM ကို စာရင်းသွင်းလို့ မရဘူး")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # ထွက်ရင် အမြဲ စာရင်းဖြုတ်
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")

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
        async with dom_subscription(account, "EURUSD"):
            # ဒီမှာ DOM အလုပ်လုပ်နေတယ်
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM အဆင့်")
        # ဒီမှာ DOM အလိုအလျောက် ဖြုတ်ပြီး

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) symbol အများ ဖြုတ်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # symbol အများ စာရင်းသွင်း
        print("[SUBSCRIBING] symbol အများအပြား ဆီ...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} subscribe လုပ်ပြီး")

        # သုံးသပ်မှု လုပ်...
        await asyncio.sleep(5)

        # symbol အားလုံး ဖြုတ်
        print("\n[RELEASING] subscribe အားလုံး...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} လွှတ်ပြီး")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) အမှား ကိုင်တွယ်မှု နဲ့ ရှင်းလင်းခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # စာရင်းသွင်း
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] subscribe မအောင်ဘူး {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # သုံးသပ်မှု လုပ်
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} level")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] မမျှော်လင့်တဲ့ အမှား: {e}")

    finally:
        # စာရင်းသွင်း ထားရင် အမြဲ ရှင်း
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM လွှတ်ပြီးပြီ")
                else:
                    print(f"[WARNING] {symbol} ရဲ့ DOM လွှတ်လို့ မရဘူး")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) စာရင်းသွင်း စီမံ class

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """မှတ်ထားပြီး DOM ကို subscribe လုပ်တယ်။"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (စုစုပေါင်း: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] subscribe မလုပ်နိုင်ဘူး {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """DOM ကနေ unsubscribe လုပ်တယ်။"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} လက်ရှိ subscribe ထဲ မရှိဘူး")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (ကျန်တာ: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] unsubscribe မလုပ်နိုင်ဘူး {symbol}")
            return False

    async def release_all(self):
        """လက်ရှိ subscribe အားလုံး လွှတ်တယ်။"""
        print(f"[RELEASING] subscribe အားလုံး {len(self.active_subscriptions)}...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] subscribe အားလုံး လွှတ်ပြီး")

    def list_active(self):
        """လက်ရှိ subscribe အားလုံး စာရင်းပြတယ်။"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # symbol အများ စာရင်းသွင်း
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Subscriptions: {manager.list_active()}")

        # သုံးသပ်မှု လုပ်...
        await asyncio.sleep(5)

        # symbol တစ်ခု ဖြုတ်
        await manager.unsubscribe("GBPUSD")

        # ကျန်တာ အားလုံး ဖြုတ်
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) ခဏ DOM လက်ရှိ အခြေအနေ ကူညီ function

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    DOM လက်ရှိပုံ ကို အမြန်ယူပြီး အလိုအလျောက် ရှင်းတဲ့ helper။
    Subscribe -> အချက်အလက် ယူ -> Release
    """
    try:
        # စာရင်းသွင်း
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] subscribe မအောင်ဘူး {symbol}")
            return None

        # DOM ဒေတာ ယူ
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # အမြဲ ဖြုတ်
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] ရှင်းရင်း အမှား: {e}")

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] ယူနေတယ် {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  အဆင့်: {len(dom_data.mql_book_infos)}")
                print(f"  BUY volume: {buy_volume:.2f} lots")
                print(f"  SELL volume: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # လက်ရှိ အခြေအနေ ကြား ခဏ နား

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [MarketBookAdd](./market_book_add.md) - DOM အပ်ဒိတ် စာရင်းသွင်းခြင်း
* [MarketBookGet](./market_book_get.md) - DOM ဒေတာ ယူခြင်း
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market Watch symbol စီမံခြင်း
