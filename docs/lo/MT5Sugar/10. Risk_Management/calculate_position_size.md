# ຄຳນວນ Position Size (`calculate_position_size`)

> **Sugar method:** ຄຳນວນຂະໜາດ position ທີ່ເໝາະສົມ ໂດຍອີງຕາມເປີເຊັນຄວາມສ່ຽງຂອງບັນຊີ ແລະ stop loss.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **ຄ່າທີ່ສົ່ງກັບ:** ຂະໜາດ position ເປັນ lots (float)
* **ຊັ້ນ:** ລະດັບສູງ (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ແມ່ນ | - | symbol ສຳລັບເທຣດ (ຕົວຢ່າງ: "EURUSD") |
| `risk_percent` | `float` | ແມ່ນ | - | ຄວາມສ່ຽງເປັນເປີເຊັນຂອງຍອດເງິນ (ເຊັ່ນ 2.0 ໝາຍເຖິງ 2%) |
| `sl_pips` | `float` | ແມ່ນ | - | ໄລຍະຫ່າງ Stop Loss ເປັນ pips |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `float` | ຂະໜາດ position ເປັນ lots ທີ່ເໝາະສົມ ແລະ ປັບຕາມຂໍ້ຈຳກັດຂອງ symbol |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ຄຳນວນຂະໜາດ position ໂດຍອີງຕາມເປີເຊັນຄວາມສ່ຽງທີ່ກຳນົດໄວ້
- ໃຊ້ສູດຈັດການຄວາມສ່ຽງ forex ມາດຕະຖານ
- ປັບຕາມຂໍ້ຈຳກັດ volume ຂອງ symbol ອັດຕະໂນມັດ
- ຄືນຄ່າ volume ທີ່ພ້ອມໃຊ້ໃນຄຳສັ່ງ

**ພຶດຕິກຳຫຼັກ:**

(balance × risk% / 100) / (sl_pips × pip_value)`=- ສູດ: `volume = (balance × risk% / 100) / (sl_pips × pip_value)` = (balance × risk% / 100) / (sl_pips × pip_value)`
- ຄຳນວນມູນຄ່າ pip ດ້ວຍສູດ: `point × 10 × contract_size`
- ປັດຄ່າຕາມ volume_step ຂອງ symbol
- ຈຳກັດຄ່າໃຫ້ຢູ່ລະຫວ່າງ volume_min ແລະ volume_max
- ຄຳນວນໂດຍອີງຕາມຍອດເງິນບັນຊີປັດຈຸບັນ

**ສູດຈັດການຄວາມສ່ຽງ:**

1. ຄຳນວນຈຳນວນເງິນທີ່ສ່ຽງເປັນສະກຸນເງິນຂອງບັນຊີ
2. ຄຳນວນມູນຄ່າ pip ສຳລັບ 1 lot
risk_amount / (sl_pips × pip_value)=3. ຄຳນວນ volume = risk_amount / (sl_pips × pip_value) = risk_amount / (sl_pips × pip_value)
4. ປັດຄ່າ ແລະ ຈຳກັດຕາມຂໍ້ກຳນົດຂອງ symbol

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds ເປັນ volume_step
    ↓ clamps ເປັນ volume_min/volume_max
    ↓ returns adjusted volume
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ get_balance() ເພື່ອດຶງຍອດເງິນປັດຈຸບັນ
2. Sugar ເອີ້ນ get_symbol_info() ເພື່ອດຶງພາຣາມິເຕີຂອງ symbol
3. Sugar ຄຳນວນ risk_amount ຈາກ balance ແລະ risk_percent
4. Sugar ຄຳນວນ pip_value ໂດຍໃຊ້ point ແລະ contract_size
5. Sugar ຄຳນວນ volume ເບື້ອງຕົ້ນຕາມສູດ
6. Sugar ປັດ volume ຕາມ volume_step
7. Sugar ຈຳກັດ volume ໃຫ້ຢູ່ລະຫວ່າງ volume_min ແລະ volume_max
8. ຄືນຄ່າ volume ສຸດທ້າຍ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- ໃຊ້: get_balance (ແຖວ 386), get_symbol_info (ແຖວ 1615)

---

## ເມື່ອໃດຄວນໃຊ້

**ໃຊ້ `calculate_position_size()` ເມື່ອ:**

- ນຳລະບົບຈັດການຄວາມສ່ຽງແບບເປີເຊັນຄົງທີ່ໄປໃຊ້
- ພັດທະນາລະບົບເທຣດອັດຕະໂນມັດ
- ຄຳນວນຂະໜາດ position ທີ່ປອດໄພ
- ກຳນົດຂະໜາດ position ຕາມຄວາມສ່ຽງ
- ປະຕິບັດຕາມຫຼັກການຈັດການເງິນ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ໃຊ້ຂະໜາດ lot ຄົງທີ່
- ກຳນົດຂະໜາດ position ດ້ວຍຕົນເອງ
- ບໍ່ໄດ້ໃຊ້ stop loss
- ຕ້ອງການຄຳນວນຄວາມສ່ຽງທີ່ຊັບຊ້ອນກວ່ານີ້
- ກຳນົດຂະໜາດ position ໄວ້ລ່ວງໜ້າແລ້ວ

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ຄວາມສ່ຽງ 2% ຕໍ່ການເທຣດ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Risk 2% per trade
    sl_pips = 50  # 50 pip stop loss

    # ຄຳນວນຂະໜາດ position
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # ດຶງຂໍ້ມູນບັນຊີ
    balance = await sugar.get_balance()

    print(f"ຍອດເງິນບັນຊີ: ${balance:.2f}")
    print(f"ຄວາມສ່ຽງຕໍ່ການເທຣດ: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"ໄລຍະ stop loss: {sl_pips} pips")
    print(f"ຂະໜາດ position: {volume} lots")

    # ສົ່ງຄຳສັ່ງໂດຍໃຊ້ຂະໜາດທີ່ຄຳນວນໄດ້
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"ສົ່ງຄຳສັ່ງແລ້ວ: {ticket}")

# ຜົນທີ່ໄດ້:
# ຍອດເງິນບັນຊີ: $10000.00
# ຄວາມສ່ຽງຕໍ່ການເທຣດ: 2.0% = $200.00
# ໄລຍະ stop loss: 50 pips
# ຂະໜາດ position: 0.4 lots
# ສົ່ງຄຳສັ່ງແລ້ວ: 123456789
```

### ຕົວຢ່າງ 2: ລະດັບຄວາມສ່ຽງທີ່ແຕກຕ່າງກັນ

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # ລອງລະດັບຄວາມສ່ຽງທີ່ແຕກຕ່າງກັນ
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"ຂະໜາດ position ສຳລັບ {symbol} ໂດຍມີ{sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% ຄວາມສ່ຽງ: {volume} lots")

# ຜົນທີ່ໄດ້:
# ຂະໜາດ position ສຳລັບ EURUSD ໂດຍມີ30 pip SL:
#   0.5% ຄວາມສ່ຽງ: 0.17 lots
#   1.0% ຄວາມສ່ຽງ: 0.33 lots
#   2.0% ຄວາມສ່ຽງ: 0.67 lots
#   5.0% ຄວາມສ່ຽງ: 1.67 lots
```

### ຕົວຢ່າງ 3: Stop Loss ໄລຍະໃກ້ ແລະ ໄລຍະໄກ

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # ລອງໄລຍະ stop loss ທີ່ແຕກຕ່າງກັນ
    stop_losses = [20, 50, 100, 200]

    print(f"ຂະໜາດ position ເມື່ອຄວາມສ່ຽງຢູ່ທີ່ {risk_percent}% risk:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip ຂອງ SL: {volume} lots")

# ຜົນທີ່ໄດ້:
# ຂະໜາດ position ເມື່ອຄວາມສ່ຽງຢູ່ທີ່ 2.0% risk:
#   20 pip ຂອງ SL: 1.0 lots
#   50 pip ຂອງ SL: 0.4 lots
#   100 pip ຂອງ SL: 0.2 lots
#   200 pip ຂອງ SL: 0.1 lots
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ໃຊ້ points ແທນ pips**
```python
# ຂໍ້ຜິດພາດ: sl_pips ຕ້ອງການຄ່າ pips ບໍ່ແມ່ນ points
sl_points = 200  # 200 points = 20 pips for EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# ຄຳນວນໂດຍໃຊ້ 200 pips ແທນ 20 pips ເຮັດໃຫ້ volume ນ້ອຍກວ່າທີ່ຄວນ 10 ເທົ່າ
```

**ວິທີແກ້:** ປ່ຽນ points ເປັນ pips ກ່ອນ
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**ຂໍ້ຜິດພາດ 2: ບໍ່ກວດ volume ຂັ້ນຕ່ຳ**
```python
# SL ສັ້ນເກີນໄປ ຫຼື ຄວາມສ່ຽງຕ່ຳເກີນໄປ ອາດເຮັດໃຫ້ volume ຕ່ຳກວ່າຄ່າຂັ້ນຕ່ຳ
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# ຄືນຄ່າ volume_min (0.01) ແມ່ນແຕ່ຜົນຄຳນວນໄດ້ 0.001
```

**ວິທີແກ້:** ກວດຄ່າ volume ທີ່ຄຳນວນໄດ້
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"ຄຳເຕືອນ: ກຳລັງໃຊ້ volume ຂັ້ນຕ່ຳ {volume}")
    print("ພິຈາລະນາເພີ່ມ risk% ຫຼື ຂະຫຍາຍໄລຍະ stop loss")
```

**ຂໍ້ຜິດພາດ 3: ຍອດເງິນປ່ຽນໄປໃນລະຫວ່າງເທຣດ**
```python
# volume ທີ່ຄຳນວນຈາກຍອດເງິນເລີ່ມຕົ້ນ
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# ຫຼັງຈາກເທຣດຫຼາຍຄັ້ງ ຍອດເງິນປ່ຽນແລ້ວ
# ແຕ່ຍັງໃຊ້ຄ່າ volume ທີ່ຄຳນວນໄວ້ກ່ອນ
await sugar.buy_market("EURUSD", volume=volume)  # May risk more/less than 2%
```

**ວິທີແກ້:** ຄຳນວນໃໝ່ກ່ອນທຸກຄຳສັ່ງເທຣດ
```python
# ຄຳນວນຄ່າໃໝ່ກ່ອນທຸກການເທຣດ
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# ນຳຄ່ານີ້ໄປໃຊ້ທັນທີ
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ຟັງຊັນກຳນົດຂະໜາດ position ພ້ອມການກວດສອບ**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """ຄຳນວນຂະໜາດ position ພ້ອມການກວດສອບ."""
    # ຄຳນວນ
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # ດຶງຂໍ້ຈຳກັດ
    info = await sugar.get_symbol_info(symbol)

    # ກວດວ່າເຖິງຄ່າຂັ້ນຕ່ຳຫຼືບໍ່
    if volume == info.volume_min:
        print(f"ຄຳເຕືອນ: ຢູ່ທີ່ volume ຂັ້ນຕ່ຳ {volume}")
        print(f"ຄວາມສ່ຽງຈິງອາດສູງກວ່າ {risk_pct}%")

    # ກວດວ່າເຖິງຄ່າສູງສຸດຫຼືບໍ່
    if volume == info.volume_max:
        print(f"ຄຳເຕືອນ: ຢູ່ທີ່ volume ສູງສຸດ {volume}")
        print(f"ຄວາມສ່ຽງເກີນ {risk_pct}% - ລົດຄວາມສ່ຽງ ຫຼື ຂະຫຍາຍ SL")

    return volume

# ວິທີໃຊ້
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**ເຄັດລັບ 2: ຄຳນວນມູນຄ່າຄວາມສ່ຽງຈິງເປັນເງິນ**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """ຄຳນວນ ແລະ ສະແດງຄວາມສ່ຽງເປັນເງິນ."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # ດຶງຂໍ້ມູນ symbol
    info = await sugar.get_symbol_info(symbol)

    # ຄຳນວນ pip value
    pip_value = info.point * 10 * info.contract_size

    # ຄຳນວນ dollar risk
    dollar_risk = sl_pips * pip_value * volume

    print(f"ຍອດເງິນ: ${balance:.2f}")
    print(f"ຄວາມສ່ຽງ: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"ຂະໜາດ volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"ຄວາມສ່ຽງຈິງ: ${dollar_risk:.2f}")

# ວິທີໃຊ້
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**ເຄັດລັບ 3: ແບ່ງຄວາມສ່ຽງສຳລັບຫຼາຍ position**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """ແບ່ງຄວາມສ່ຽງລວມໃຫ້ຫຼາຍ position."""
    # ແບ່ງຄວາມສ່ຽງເທົ່າໆກັນ
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# ວິທີໃຊ້
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# ແຕ່ລະ position ສ່ຽງ 2% (6% / 3 positions)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [calculate_required_margin](calculate_required_margin.md) - ຄຳນວນ margin ສຳລັບ position
- [can_open_position](can_open_position.md) - ກວດວ່າສາມາດເປີດ position ໄດ້ຫຼືບໍ່
- [get_balance](../2.%20Account_Properties/get_balance.md) - ດຶງຍອດເງິນບັນຊີ
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - ດຶງພາຣາມິເຕີຂອງ symbol
