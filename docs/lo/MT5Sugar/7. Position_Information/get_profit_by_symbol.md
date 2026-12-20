# ດຶງກຳໄລຕາມ symbol (`get_profit_by_symbol`)

> **Sugar method:** ສົ່ງກຳໄລ/ຂາດທຶນທີ່ຍັງບໍ່ຮັບຮູ້ລວມຂອງ symbol ທີ່ລະບຸກັບ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_profit_by_symbol(symbol)`
* **ຄ່າທີ່ສົ່ງກັບ:** P&L ລວມທີ່ຍັງບໍ່ຮັບຮູ້ຂອງ symbol ເປັນ float
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-------------|--------|----------|---------------|----------------|
| `symbol` | `str` | Yes | - | symbol ທີ່ໃຊ້ເທຣດ (ເຊັ່ນ "EURUSD") |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|--------|----------------|
| `float` | P&L ລວມທີ່ຍັງບໍ່ຮັບຮູ້ຂອງ symbol ໃນສະກຸນເງິນບັນຊີ (ຄ່າບວກ = ກຳໄລ, ຄ່າລົບ = ຂາດທຶນ) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ລວມກຳໄລ/ຂາດທຶນຂອງ position ທຸກລາຍການຕາມ symbol ທີ່ລະບຸ
- ສົ່ງຄ່າ P&L ທີ່ຍັງບໍ່ຮັບຮູ້ລວມຂອງ symbol ນັ້ນກັບ
- ສົ່ງຄ່າ 0.0 ກັບຖ້າ symbol ນັ້ນບໍ່ມີ position
- ຄຳນວນເປັນສະກຸນເງິນຂອງບັນຊີ

**ພຶດຕິກຳຫຼັກ:**

- ການກວດຊື່ symbol ແຍກຕົວພິມໃຫຍ່-ນ້ອຍ
- ລວມທັງ position BUY ແລະ SELL
- ສົ່ງ 0.0 ກັບຖ້າບໍ່ມີ position ທີ່ກົງກັນ
- ສະເພາະ P&L ທີ່ຍັງລອຍຕົວ (ຍັງບໍ່ຮັບຮູ້)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ ກັ່ນຕອງຕາມ symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ ສົ່ງຍອດລວມກັບ
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_opened_orders()
2. Sugar ກັ່ນຕອງ position_infos ຕາມ symbol
3. ລວມ pos.profit ຂອງ position ທີ່ກົງກັນ
4. ສົ່ງຜົນລວມກັບ (0.0 ຖ້າບໍ່ມີລາຍການກົງກັນ)

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_profit_by_symbol()` ເມື່ອ:**

- ຕິດຕາມຜົນງານແຕ່ລະ symbol
- ຈັດການຄວາມສ່ຽງຕາມ symbol
- ປຽບທຽບກຳໄລລະຫວ່າງ symbol
- ໃຊ້ strategy ທີ່ເນັ້ນ symbol ໂດຍສະເພາະ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການກຳໄລລວມຈາກທຸກ symbol (ໃຊ້ `get_total_profit()`)
- ຕ້ອງການກຳໄລຂອງ position ລາຍການໃດໜຶ່ງ (ໃຊ້ position.profit)
- ຕ້ອງການກຳໄລທີ່ຮັບຮູ້ແລ້ວ (ໃຊ້ method ສຳລັບປະຫວັດ)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: P&L ຂອງ symbol ແບບພື້ນຖານ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ດຶງກຳໄລຂອງ EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"ກຳໄລ EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"ຂາດທຶນ EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD ບໍ່ມີກຳໄລຂາດທຶນ ຫຼືບໍ່ມີ position")
```

### ຕົວຢ່າງ 2: ປຽບທຽບຜົນງານຂອງ symbol

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("ຜົນງານຂອງ symbol:")
    ສຳລັບ symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "loss"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: ບໍ່ມີ position")
```

### ຕົວຢ່າງ 3: Stop Loss ແຍກຕາມ symbol

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Close EURUSD if loss exceeds $50

    # ເປີດ position EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"ກຳລັງຕິດຕາມ {symbol}; ຂີດຈຳກັດຂາດທຶນ ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"P&L ຂອງ {symbol}: ${profit:.2f}")

        if profit <= max_ຂາດທຶນ:
            print(f"ຮອດຂີດຈຳກັດຂາດທຶນແລ້ວ, ກຳລັງປິດ position {symbol} ທັງໝົດ")

            # ປິດ position ຂອງ symbol ທັງໝົດ
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"ປິດ position {symbol} ແລ້ວ {closed} ລາຍການ")
            break

        await asyncio.sleep(5)
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: symbol ແຍກຕົວພິມໃຫຍ່-ນ້ອຍ**
```python
# ERROR: ຕົວພິມໃຫຍ່-ນ້ອຍຂອງ symbol ມີຜົນ
profit = await sugar.get_profit_by_symbol("eurusd")
# ສົ່ງ 0.0 ກັບຖ້າຊື່ position ແມ່ນ "EURUSD"
```

**ວິທີແກ້:** ໃຊ້ຊື່ symbol ຕົວພິມໃຫຍ່
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**ຂໍ້ຜິດພາດ 2: ຄາດວ່າຈະໄດ້ ບໍ່ມີ ແທນ 0**
```python
# ສົ່ງຄ່າ 0.0 ກັບຖ້າບໍ່ມີ position, ບໍ່ແມ່ນ None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 is falsy
    print("ມີກຳໄລ/ຂາດທຶນ")
```

**ວິທີແກ້:** ປຽບທຽບຄ່າໂດຍກົງ
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"P&L ຂອງ EURUSD: ${profit:.2f}")
else:
    print("EURUSD ບໍ່ມີ exposure ຫຼືບໍ່ມີ position")
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ກວດວ່າມີ position ຫຼືບໍ່**
```python
# ອ່ານກຳໄລຂອງ symbol ທີ່ບໍ່ມີ position
profit = await sugar.get_profit_by_symbol("XAUUSD")
# ສົ່ງ 0.0 ກັບ ແຕ່ບໍ່ສາມາດແຍກໄດ້ວ່າ:
# 1. ບໍ່ມີ position
# 2. position ຢູ່ຈຸດຄຸ້ມທຶນ
```

**ວິທີແກ້:** ກວດຈຳນວນ position ກ່ອນ
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} position: ${profit:.2f}")
else:
    print("ບໍ່ມີ position XAUUSD")
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ຊອກຫາ symbol ທີ່ຜົນງານດີ/ບໍ່ດີທີ່ສຸດ**
```python
# ດຶງລາຍຊື່ symbol ທີ່ເຄີຍເທຣດ
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# ຊອກຫາລາຍການທີ່ຜົນງານດີທີ່ສຸດ
profits = {}
ສຳລັບ symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"ດີທີ່ສຸດ: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"ອ່ອນສຸດ: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**ເຄັດລັບ 2: ຄຳນວນ exposure ຂອງ symbol ພ້ອມ P&L**
```python
async def symbol_exposure(sugar, symbol):
    """ດຶງຂໍ້ມູນ exposure ຂອງ symbol ໃຫ້ຄົບຖ້ວນ."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# ວິທີໃຊ້
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} position,"
      f"{exposure['volume']} lots, P&L: ${exposure['profit']:.2f}")
```

**ເຄັດລັບ 3: ປິດ position ຂອງ symbol ຖ້າຂາດທຶນ**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """ປິດ position ຂອງ symbol ທີ່ຂາດທຶນເກີນຄ່າ threshold."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    ສຳລັບ symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_ຂາດທຶນ:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"ປິດ position {symbol} ແລ້ວ {closed} ລາຍການ (ຂາດທຶນ: ${profit:.2f})")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_total_profit](get_total_profit.md) - ກຳໄລລວມຈາກທຸກ symbol
- [get_positions_by_symbol](get_positions_by_symbol.md) - ດຶງ position ຕາມ symbol
- [count_open_positions](count_open_positions.md) - ນັບຕາມ symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - ປິດທັງໝົດ ສຳລັບ symbol
