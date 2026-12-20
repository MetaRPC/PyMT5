# ດຶງຂໍ້ມູນ Market Depth

> **Request:** ດຶງຂໍ້ມູນ Depth of Market (order book) ປັດຈຸບັນຂອງ symbol ທີ່ສະໝັກຮັບໄວ້.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.market_book_get(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `MarketBookGet` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)
* **Enum ໃນ method ນີ້:** 1 enum ມີ 4 constant (ເປັນ output 1 ຄ່າ)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        ດຶງຂໍ້ມູນ Depth of Market (DOM) ປັດຈຸບັນຂອງ symbol.

        ຄ່າທີ່ຄືນກັບ:
            MarketBookGetData: ລາຍການ book entry ຂອງ DOM ສຳລັບ symbol ນັ້ນ.
        """
```

**message ຂອງ request:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // ຊື່ symbol
}
```

---

## 🔽 ຂໍ້ມູນເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | ຊື່ symbol (ຕົວຢ່າງ "EURUSD")                 |
| `deadline`           | `Optional[datetime]`           | ເວລາສິ້ນສຸດການດຳເນີນງານ (ບໍ່ບັງຄັບ)       |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event ສຳລັບຍົກເລີກ request (ບໍ່ບັງຄັບ)        |

---

## ⬆️ ຜົນລັບ

ຄືນຄ່າເປັນອັອບເຈັກ `MarketBookGetData`.

**field ຂອງ MarketBookGetData:**

| ຟິວ | ປະເພດ | ຄຳອະທິບາຍ |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | ລາຍການ order book entry             |

**field ຂອງ MrpcMqlBookInfo:**

| ຟິວ | ປະເພດ | ຄຳອະທິບາຍ |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | ປະເພດ order (enum)                   |
| `price`                | `double`  | ລະດັບລາຄາ                          |
| `volume`               | `int64`   | ປະລິມານເປັນ lot (ຮຸ່ນເກົ່າ)       |
| `volume_real`          | `double`  | ປະລິມານຈິງເປັນ lot                |

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

### `BookType`

ໃຊ້ໃນ `MrpcMqlBookInfo` ເພື່ອລະບຸປະເພດ order book entry.

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | order SELL                           |
| `BOOK_TYPE_BUY`         | 1     | order BUY                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | order SELL ໃນລາຄາຕະຫຼາດ           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | order BUY ໃນລາຄາຕະຫຼາດ            |

**ວິທີໃຊ້:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# ເຂົ້າເຖິງຄ່າ enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 ສະຫຼຸບສັ້ນໆ

* **ມັນເຮັດຫຍັງ.** ດຶງຂໍ້ມູນຕະຫຼາດ Level 2 (order book) ປັດຈຸບັນຂອງ symbol.
* **ໃຊ້ເພື່ອຫຍັງ.** ວິເຄາະ market depth, ສະພາບຄ່ອງ Bid/Ask ແລະກະແສ order.
* **ຕ້ອງສະໝັກຮັບກ່ອນ.** ຕ້ອງເອີ້ນ `market_book_add` ກ່ອນ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ດຶງພາບລວມ DOM ປັດຈຸບັນ
* ວິເຄາະລະດັບສະພາບຄ່ອງ Bid/Ask
* ຕິດຕາມຄວາມເລິກຂອງ order book
* ລະບຸເຂດແນວຮັບ/ແນວຕ້ານ
* ຄຳນວນປະລິມານໃນແຕ່ລະລະດັບລາຄາ
* ກວດຈັບ order ຂະໜາດໃຫຍ່ (iceberg)
* ວິເຄາະໂຄງສ້າງຕະຫຼາດລະດັບລະອຽດ

---

## 📚 ບົດສອນ

ຄຳອະທິບາຍແບບລະອຽດທີລະບັນທັດພ້ອມຕົວຢ່າງ ອ່ານໄດ້ທີ່:
**[MarketBookGet - ວິທີເຮັດວຽກ](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method `MT5Account` ທຸກອັນມີການປ້ອງກັນໃນຕົວຈາກ gRPC error ຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **ຕ້ອງສະໝັກຮັບກ່ອນ:** ຕ້ອງເອີ້ນ `market_book_add` ກ່ອນ method ນີ້.
* **ຂໍ້ມູນວ່າງ:** ຄືນລາຍການວ່າງຖ້າບໍ່ມີຂໍ້ມູນ DOM.
* **ການຮອງຮັບຂອງ broker:** broker ບາງລາຍບໍ່ໄດ້ໃຫ້ຂໍ້ມູນ DOM.
* **ພາບລວມແບບ real-time:** ຄືນສະຖານະປັດຈຸບັນໃນເວລາທີ່ສົ່ງ request.
* **field ປະລິມານ:** ໃຊ້ `volume_real` (`double`) ແທນ `volume` (`int64`).
* **ລະດັບລາຄາ:** ຈັດລຽງຕາມລາຄາ (Bid/Ask ທີ່ດີທີ່ສຸດຢູ່ກ່ອນ).

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ດຶງຂໍ້ມູນ DOM ປັດຈຸບັນ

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
        # ກ່ອນອື່ນ ສະໝັກຮັບ DOM
        await account.market_book_add("EURUSD")

        # ດຶງຂໍ້ມູນ DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] ຂໍ້ມູນ DOM ຂອງ EURUSD:")
        print(f"ຈຳນວນລະດັບທັງໝົດ: {len(dom_data.mql_book_infos)}\n")

        print(f"{'ປະເພດ':<10} {'ລາຄາ':<15} {'ປະລິມານ':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # ສະແດງ 10 ລະດັບທຳອິດ
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) ວິເຄາະ Spread ລະຫວ່າງ Bid/Ask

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

        # ສະໝັກຮັບແລະດຶງ DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] ບໍ່ມີຂໍ້ມູນ DOM ສຳລັບ {symbol}")
            return

        # ແຍກ order BUY ແລະ SELL
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  Bid ທີ່ດີທີ່ສຸດ: {best_bid.price:.5f} (ປະລິມານ: {best_bid.volume_real:.2f})")
            print(f"  Ask ທີ່ດີທີ່ສຸດ: {best_ask.price:.5f} (ປະລິມານ: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pip)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) ຄຳນວນສະພາບຄ່ອງລວມ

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

        # ຄຳນວນປະລິມານລວມແຕ່ລະຝັ່ງ
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  ຈຳນວນລະດັບ DOM ທັງໝົດ: {len(dom_data.mql_book_infos)}")
        print(f"  ປະລິມານຝັ່ງ BUY: {buy_volume:.2f} lot")
        print(f"  ປະລິມານຝັ່ງ SELL: {sell_volume:.2f} lot")
        print(f"  ປະລິມານລວມ: {total_volume:.2f} lot")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] ສະພາບຄ່ອງຝັ່ງ BUY ສູງ")
            elif sell_percent > 60:
                print("  [SIGNAL] ສະພາບຄ່ອງຝັ່ງ SELL ສູງ")
            else:
                print("  [SIGNAL] ສະພາບຄ່ອງສອງຝັ່ງໃກ້ຄຽງກັນ")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) ຊອກຫາລະດັບແນວຮັບ/ແນວຕ້ານ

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

        # ຊອກຫາ 5 ລະດັບທີ່ມີປະລິມານສູງສຸດ
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - ລະດັບທີ່ມີປະລິມານສູງສຸດ:\n")
        print(f"{'ລຳດັບ':<6} {'ປະເພດ':<10} {'ລາຄາ':<15} {'ປະລິມານ':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] ກຸ່ມປະລິມານຂະໜາດໃຫຍ່ອາດເປັນແນວຮັບ/ແນວຕ້ານ")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) ຕິດຕາມຄວາມບໍ່ສົມດຸນຂອງ DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """ຕິດຕາມຄວາມບໍ່ສົມດຸນຂອງ DOM ຕາມໄລຍະເວລາທີ່ກຳນົດ"""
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
        print(f"[MONITORING] ກຳລັງຕິດຕາມຄວາມບໍ່ສົມດຸນຂອງ DOM ສຳລັບ {symbol} ເປັນເວລາ {duration} ວິນາທີ\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # ຄຳນວນຄວາມບໍ່ສົມດຸນ
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # ລ້າງໜ້າຈໍ
                print("\033[2J\033[H")

                print(f"=== ຄວາມບໍ່ສົມດຸນ DOM ຂອງ {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nຄວາມບໍ່ສົມດຸນ: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] ແຮງຊື້ BUY ສູງ")
                elif imbalance < -20:
                    print("\n[SIGNAL] ແຮງຂາຍ SELL ສູງ")
                else:
                    print("\n[SIGNAL] ຕະຫຼາດມີຄວາມສົມດຸນ")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] ຢຸດຕິດຕາມແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) ວິເຄາະ Volume at Price (VAP)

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

        # ແບ່ງກຸ່ມປະລິມານຕາມຊ່ວງລາຄາ (ຕົວຢ່າງ ຊ່ວງລະ 5 pip)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # ປັດລາຄາໄປຫາຊ່ວງທີ່ໃກ້ທີ່ສຸດ
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # ຈັດລຽງຕາມລາຄາ
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} (ຊ່ວງລະ {pip_range} pip)\n")
        print(f"{'ຊ່ວງລາຄາ':<20} {'ປະລິມານ':<15} {'ແຖບ':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # ສະແດງ 15 ຊ່ວງທຳອິດ
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [MarketBookAdd](./market_book_add.md) - ສະໝັກຮັບການອັບເດດ DOM
* [MarketBookRelease](./market_book_release.md) - ຍົກເລີກການສະໝັກ DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - ດຶງລາຄາ tick ປັດຈຸບັນ
