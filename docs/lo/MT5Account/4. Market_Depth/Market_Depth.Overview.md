# MT5Account - ພາບລວມ Market Depth

> ສະໝັກຮັບ, ດຶງ ແລະຈັດການຂໍ້ມູນ Depth of Market (DOM): ຕິດຕາມ order book, ວິເຄາະສະພາບຄ່ອງ ແລະເບິ່ງລະດັບ Bid/Ask.

## 📁 ມີຫຍັງຢູ່ໃນກຸ່ມນີ້

### ການໃຊ້ DOM

* **[market_book_add](./market_book_add.md)** - ສະໝັກຮັບການອັບເດດ DOM ຂອງ symbol.
* **[market_book_get](./market_book_get.md)** - ດຶງຂໍ້ມູນ DOM ປັດຈຸບັນ.
* **[market_book_release](./market_book_release.md)** - ຍົກເລີກການສະໝັກຮັບການອັບເດດ DOM.

---

## 📚 ບົດສອນທີລະຂັ້ນຕອນ

**ໝາຍເຫດ:** ທຸກ method ຂອງ DOM ເປັນ async. ເບິ່ງໜ້າຂອງແຕ່ລະ method ເພື່ອອ່ານຕົວຢ່າງລະອຽດ.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - ຕົວຢ່າງການສະໝັກຮັບ
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - ຮູບແບບການວິເຄາະ DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - ຕົວຢ່າງການລ້າງຊັບພະຍາກອນ

---

## 🧭 ສະຫຼຸບໃຫ້ເຂົ້າໃຈງ່າຍ

* **market_book_add** -> **ສະໝັກຮັບ** ຂໍ້ມູນຕະຫຼາດ Level 2 (order book).
* **market_book_get** -> **ດຶງ** ພາບລວມ DOM ປັດຈຸບັນພ້ອມລະດັບ Bid/Ask.
* **market_book_release** -> **ຍົກເລີກການສະໝັກ** ແລະຄືນຊັບພະຍາກອນເມື່ອໃຊ້ສຳເລັດ.

> ຈື່ງ່າຍໆ: **ສະໝັກຮັບຄັ້ງດຽວ** ດ້ວຍ `market_book_add`, **ດຶງຂໍ້ມູນຊ້ຳໄດ້** ດ້ວຍ `market_book_get` ແລະ **ລ້າງຊັບພະຍາກອນ** ດ້ວຍ `market_book_release`.

---

## ເລືອກໃຊ້ແບບໄວ

| ຖ້າຕ້ອງການ...                                   | ໃຊ້                   | ຜົນລັບ                    | ຂໍ້ມູນເຂົ້າຫຼັກ                          |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| ສະໝັກຮັບການອັບເດດ DOM                         | `market_book_add`     | MarketBookAddData          | symbol                              |
| ດຶງພາບລວມ order book ປັດຈຸບັນ                  | `market_book_get`     | MarketBookGetData          | symbol                              |
| ຍົກເລີກການສະໝັກ DOM                             | `market_book_release` | MarketBookReleaseData      | symbol                              |
| ວິເຄາະສະພາບຄ່ອງ Bid/Ask                        | `market_book_get`     | MarketBookGetData          | symbol                              |
| ຕິດຕາມກະແສ order                               | `market_book_get`     | MarketBookGetData          | symbol (ໃນ loop)                    |
| ຊອກຫາລະດັບແນວຮັບ/ແນວຕ້ານ                   | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ ລິ້ງອ້າງອີງ ແລະຂໍ້ຄວນຮູ້

* **ການຮອງຮັບຂອງ broker:** broker ບາງລາຍບໍ່ໄດ້ໃຫ້ຂໍ້ມູນ DOM, ກວດສອບກັບ broker ຂອງທ່ານ.
* **ຕ້ອງສະໝັກຮັບກ່ອນ:** ຕ້ອງເອີ້ນ `market_book_add` ກ່ອນ `market_book_get`.
* **ຕ້ອງເລືອກ symbol ກ່ອນ:** ກວດໃຫ້ແນ່ໃຈວ່າ symbol ຢູ່ໃນ Market Watch ກ່ອນສະໝັກຮັບ.
* **ຍົກເລີກການສະໝັກທຸກຄັ້ງ:** ເມື່ອໃຊ້ສຳເລັດ ໃຫ້ເອີ້ນ `market_book_release` ເພື່ອຄືນຊັບພະຍາກອນ.
* **ຂໍ້ມູນວ່າງ:** ຄືນລາຍການວ່າງຖ້າບໍ່ມີຂໍ້ມູນ DOM ຫຼືບໍ່ໄດ້ສະໝັກຮັບ.
* **async method:** method ຂອງ DOM ທຸກອັນເປັນ async, ໃຫ້ໃຊ້ `await`.
* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method ທຸກອັນມີການເຊື່ອມຕໍ່ຄືນໃນຕົວຜ່ານ `execute_with_reconnect`.
* **ແຍກຕາມ symbol:** ສະໝັກ/ຍົກເລີກການສະໝັກແຕ່ລະ symbol ແຍກກັນ.
* **enum ປະເພດ:** ໃນ `MrpcMqlBookInfo`, ຄ່າ 0 ແລະ 2 ແມ່ນ order SELL, ຄ່າ 1 ແລະ 3 ແມ່ນ order BUY.
* **field ປະລິມານ:** ໃຊ້ `volume_real` (`double`) ແທນ `volume` (`int64`).
* **ຂໍ້ມູນ real-time:** DOM ອັບເດດແບບ real-time, ໃຫ້ເອີ້ນ `market_book_get` ຊ້ຳໆເພື່ອຕິດຕາມ.

---

## 🟢 ຕົວຢ່າງ code ແບບສັ້ນ

```python
import asyncio
from MetaRpcMT5 import MT5Account

# ສະໝັກຮັບ DOM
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
        # ສະໝັກຮັບ DOM ຂອງ EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] ສະໝັກຮັບ DOM ຂອງ EURUSD ສຳເລັດແລ້ວ")
        else:
            print(f"[FAILED] ສະໝັກຮັບບໍ່ສຳເລັດ")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# ດຶງຂໍ້ມູນ DOM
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
        # ສະໝັກຮັບກ່ອນ
        await account.market_book_add("EURUSD")

        # ດຶງພາບລວມ DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD ມີ {len(dom_data.mql_book_infos)} ລະດັບ")

        for entry in dom_data.mql_book_infos[:5]:  # ສະແດງ 5 ລະດັບທຳອິດ
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} ປະລິມານ: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# ຍົກເລີກການສະໝັກ DOM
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
        # ສະໝັກຮັບ
        await account.market_book_add("EURUSD")

        # ວິເຄາະຂໍ້ມູນ...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] ມີ {len(dom_data.mql_book_infos)} ລະດັບ")

        # ຍົກເລີກການສະໝັກເມື່ອເຮັດວຽກສຳເລັດ
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] ຍົກເລີກ DOM ແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# ຂັ້ນຕອນການໃຊ້ DOM ແບບຄົບວົງຈອນ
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
        # 1. ສະໝັກຮັບ DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] ສະໝັກຮັບ {symbol} ບໍ່ສຳເລັດ")
            return

        print(f"[1] ສະໝັກຮັບ DOM ຂອງ {symbol} ແລ້ວ")

        # 2. ຕິດຕາມ DOM ເປັນເວລາ 10 ວິນາທີ
        print(f"[2] ກຳລັງຕິດຕາມ DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # ຄຳນວນສະພາບຄ່ອງ
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] ຈຳນວນລະດັບ: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. ຍົກເລີກການສະໝັກ
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] ຍົກເລີກ DOM ສຳເລັດແລ້ວ")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# ວິເຄາະ Spread ລະຫວ່າງ Bid/Ask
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

        # ແຍກ order BUY ແລະ SELL
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Bid ທີ່ດີທີ່ສຸດ: {best_bid.price:.5f}")
            print(f"  Ask ທີ່ດີທີ່ສຸດ: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pip")

        # ລ້າງຊັບພະຍາກອນ
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# ຕິດຕາມຫຼາຍ symbol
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
        # ສະໝັກຮັບທຸກ symbol
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # ຕິດຕາມທຸກ symbol
        print("\n[MONITORING] DOM ຂອງທຸກ symbol:")

        for _ in range(5):  # ຕິດຕາມ 5 ຮອບ
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} ຈຳນວນລະດັບ: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # ຍົກເລີກການສະໝັກຂອງທຸກ symbol
        print("\n[RELEASING] ກຳລັງຍົກເລີກທຸກການສະໝັກ...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# context manager ສຳລັບລ້າງຊັບພະຍາກອນອັດຕະໂນມັດ
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """context manager ສຳລັບລ້າງການສະໝັກ DOM ອັດຕະໂນມັດ"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"ສະໝັກຮັບ DOM ຂອງ {symbol} ບໍ່ສຳເລັດ")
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
        # ລະບົບຈະຍົກເລີກ DOM ອັດຕະໂນມັດເມື່ອອອກຈາກບລັອກ
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] ມີ {len(dom_data.mql_book_infos)} ລະດັບ")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# ຊອກຫາລະດັບສະພາບຄ່ອງທີ່ສຳຄັນ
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
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - 5 ລະດັບທີ່ມີປະລິມານສູງສຸດ:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lot")

        # ລ້າງຊັບພະຍາກອນ
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* **Symbols:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - ເພີ່ມ symbol ໃສ່ Market Watch ກ່ອນສະໝັກຮັບ
* **Prices:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - ດຶງລາຄາ tick ປັດຈຸບັນ
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - stream tick ແບບ real-time
