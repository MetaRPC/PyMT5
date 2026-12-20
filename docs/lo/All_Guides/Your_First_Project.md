# ໂປຣເຈັກທຳອິດຂອງທ່ານໃນ 10 ນາທີ (Python)

> **ເລີ່ມຕົ້ນລົງມືປະຕິບັດ** - ສ້າງ script PyMT5 ຂະໜາດນ້ອຍທີ່ເຮັດວຽກຄົບຂັ້ນຕອນ ເຊື່ອມຕໍ່, ອ່ານລາຄາ, ກຳນົດຂະໜາດການຊື້ຂາຍຕາມຄວາມສ່ຽງ ແລະ ສະແດງລາຍງານ.

---

## ຂັ້ນຕອນ 0: ຂໍ API key

ເພື່ອເຊື່ອມຕໍ່ກັບ MetaRPC endpoints (`mt5.mrpc.pro:443`), ໃຫ້ຂໍ API key ຕາມຂັ້ນຕອນຕໍ່ໄປນີ້.

1. ລົງທະບຽນຟຣີທີ່ [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. ສ້າງ API token ໃນ dashboard ຂອງທ່ານທີ່ [https://mrpc.pro/my](https://mrpc.pro/my).
3. ເກັບ token ໄວ້ໃຫ້ພ້ອມໃຊ້. ກຳນົດຄ່າຜ່ານ environment variable `MRPC_API_KEY` ຫຼື ໃຊ້ຄ່າ `TRIAL` ເພື່ອລອງໃຊ້ຄັ້ງທຳອິດໂດຍບໍ່ຕ້ອງມີ key.

ກຳນົດຄ່າ variable ໃນ shell ກ່ອນເປີດໃຊ້ script.

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

ທ່ານຍັງຕ້ອງມີບັນຊີ MT5 **demo** (login / password / server ເຊັ່ນ `MetaQuotes-Demo`). ເບິ່ງ [MT5 ສຳລັບຜູ້ເລີ່ມຕົ້ນ](MT5_For_Beginners.md) ເພື່ອສ້າງບັນຊີ.

---

## ຂັ້ນຕອນ 1: ກຽມໂປຣເຈັກ

SDK ສາມຊັ້ນ (`MT5Account` → `MT5Service` → `MT5Sugar`) ຢູ່ໃນ repository ແລ້ວ. Clone repository ແລະ ຕິດຕັ້ງ low-level client ຕາມຄຳສັ່ງນີ້.

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

ສ້າງ `main.py` ໃນ root ຂອງ repository. ການເອີ້ນໃຊ້ເປັນແບບ asynchronous ຈຶ່ງໃຫ້ script ທັງໝົດເຮັດວຽກພາຍໃນ `asyncio.run(...)`.

---

## ຂັ້ນຕອນ 2: ເຊື່ອມຕໍ່

PyMT5 ແບ່ງເປັນ **ສາມຊັ້ນ** ທີ່ສາມາດໃຊ້ຮ່ວມກັນໄດ້ ຄື low-level `MT5Account` (gRPC ໂດຍກົງ), mid-level `MT5Service` (objects ທີ່ມີ type ກຳກັບ) ແລະ high-level `MT5Sugar` (helpers ແບບຄຳສັ່ງດຽວ). ໂປຣເຈັກນີ້ໃຊ້ຊັ້ນ **Sugar** ເຊິ່ງຄອບການໃຊ້ງານອີກສອງຊັ້ນໄວ້.

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # ສ້າງ low-level client ໂດຍ session id ຈະຖືກສ້າງ ແລະ ແນບອັດຕະໂນມັດ.
    account = MT5Account(
        user=591129415,                  # login MT5 ຂອງທ່ານ
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # ທີ່ຢູ່ gateway ຂອງ MetaRPC
    )

    # ໃຊ້ Service ແລະ Sugar ຄອບ client ພ້ອມກຳນົດ symbol ເລີ່ມຕົ້ນໃຫ້ helpers.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # ເຊື່ອມຕໍ່ດ້ວຍຊື່ broker/cluster ໂດຍໃຊ້ຂໍ້ມູນເຂົ້າລະບົບຂ້າງເທິງ.
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("ເຊື່ອມຕໍ່ແລ້ວບໍ?", sugar.is_connected())
```

> ຖ້າບໍ່ຕ້ອງການຂຽນຂໍ້ມູນລັບໄວ້ໃນ code, ໃຫ້ອ່ານ `user` / `password` ຈາກ environment variables ແລະ ສົ່ງ API key ຜ່ານ `MRPC_API_KEY` (ຫຼື ໃຊ້ `TRIAL` ເພື່ອທົດລອງໂດຍບໍ່ມີ key). ເບິ່ງ [ເລີ່ມຕົ້ນ → API key](GETTING_STARTED.md).

---

## ຂັ້ນຕອນ 3: ເບິ່ງລາຄາຕະຫຼາດ

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` ສົ່ງຄືນ `PriceInfo` ທີ່ມີ `.bid`, `.ask`, `.spread` (ask − bid ໃນໜ່ວຍລາຄາ) ແລະ `.time`.

---

## ຂັ້ນຕອນ 4: ກຳນົດຂະໜາດການຊື້ຂາຍຕາມຄວາມສ່ຽງ

ໃຫ້ SDK ຄຳນວນຂະໜາດ position ໂດຍກຳນົດຄວາມສ່ຽງ 1% ຂອງ balance, SL 20 pips ແລະ ເປົ້າໝາຍ 40 pips.

```python
    # ຄຳນວນຂະໜາດ position ໂດຍສ່ຽງ 1% ຂອງ balance ດ້ວຍ SL 20 pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # ກວດສອບກ່ອນສົ່ງ order ໄປຫາ broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"ບໍ່ສາມາດຊື້ຂາຍໄດ້: {reason}")

    # ສົ່ງ Market BUY ໂດຍກຳນົດ SL/TP ເປັນ pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"ເປີດແລ້ວ #{ticket} ດ້ວຍ {lots} lots")
```

`can_open_position()` ສົ່ງຄືນ tuple `(can_open, reason)` ແລະ `buy_market_with_pips()` ສົ່ງຄືນ **position ticket**.

---

## ຂັ້ນຕອນ 5: ຈັດການ ແລະ ລາຍງານ

```python
    print("ຈຳນວນ positions ທີ່ເປີດຢູ່:", await sugar.count_open_positions())
    print("P/L ລອຍຕົວ:", await sugar.get_total_profit())

    # ປິດ positions ທີ່ເປີດໄວ້ໃນການສາທິດ.
    await sugar.close_all_positions()

    # ດຶງສະຫຼຸບປະຈຳວັນຈາກປະຫວັດ positions.
    stats = await sugar.get_daily_stats()
    print(f"ມື້ນີ້: {stats.deals_count} deals, ກຳໄລສຸດທິ {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` ສົ່ງຄືນຈຳນວນ positions ທີ່ປິດ. `get_daily_stats()` ສົ່ງຄືນ `DailyStats` ທີ່ມີ `.deals_count`, `.profit`, `.volume`, `.commission` ແລະ `.swap`.

---

## ຂັ້ນຕອນ 6: ເປີດໃຊ້ script

```bash
python main.py
```

ທ່ານຄວນເຫັນສະຖານະການເຊື່ອມຕໍ່, ລາຄາປັດຈຸບັນ, ticket ຂອງ position ທີ່ເປີດ ແລະ ສະຫຼຸບປະຈຳວັນ ດັ່ງຕົວຢ່າງ.

```
ເຊື່ອມຕໍ່ແລ້ວບໍ? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
ເປີດແລ້ວ #123456789 ດ້ວຍ 0.5 lots
ຈຳນວນ positions ທີ່ເປີດຢູ່: 1
floating P/L: -0.17
ມື້ນີ້: 1 deals, ກຳໄລສຸດທິ -0.02
```

---

## 🚀 ຂັ້ນຕອນຕໍ່ໄປ

ທ່ານໄດ້ສ້າງຂັ້ນຕອນເຊື່ອມຕໍ່ → ອ່ານລາຄາ → ຊື້ຂາຍ → ລາຍງານຄົບແລ້ວ. ຕໍ່ໄປລອງເບິ່ງ.

- ຮັບລາຄາແບບ real time → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- ວົງຈອນຂອງ strategy → **[ພາບລວມ Strategies](../Strategies/Strategies.Master.Overview.md)**.
- helpers ທັງໝົດ → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 methods + 7 properties).
- API ຂອງ terminal ທັງໝົດ → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 methods).
