# ປິດ position ທັງໝົດ (`close_position`)

> **Sugar method:** ປິດ position ທີ່ເປີດຢູ່ໂດຍໃຊ້ໝາຍເລກ ticket ດ້ວຍການເອີ້ນຄັ້ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.close_position(ticket: int)`
* **ຄ່າທີ່ສົ່ງກັບ:** `True` ຖ້າປິດສຳເລັດ, ຖ້າບໍ່ສຳເລັດຈະໄດ້ `False`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Yes | - | ໝາຍເລກ ticket ຂອງ position to close |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `bool` | `True` ຖ້າປິດ position ສຳເລັດ (return_code == 10009), ຖ້າບໍ່ສຳເລັດຈະໄດ້ `False` |

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ປິດ position ທັງໝົດໂດຍໃຊ້ໝາຍເລກ ticket
- ສ້າງ market order ທິດທາງກົງກັນຂ້າມໃຫ້ອັດຕະໂນມັດ (BUY→SELL, SELL→BUY)
- ສົ່ງຄ່າ boolean ທີ່ລະບຸວ່າສຳເລັດຫຼືບໍ່
- ກວດ return code ທີ່ໄດ້ຈາກ terminal

**ພຶດຕິກຳຫຼັກ:**

- position BUY ປິດດ້ວຍ SELL ໃນລາຄາ BID
- position SELL ປິດດ້ວຍ BUY ໃນລາຄາ ASK
- ສົ່ງ False ກັບຖ້າປິດບໍ່ສຳເລັດ (ບໍ່ມີ exception)
- position ຈະຖືກລຶບອອກຈາກ terminal ເມື່ອປິດສຳເລັດ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.close_position()
    ↓ ສ້າງ OrderCloseRequest
MT5Service.close_order()
    ↓ ເອີ້ນໃຊ້
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ສ້າງ OrderCloseRequest ໂດຍລະບຸ ticket
2. Sugar ເອີ້ນ Service.close_order()
3. Service ສົ່ງຕໍ່ໄປຫາ Account.order_close()
4. Account ສົ່ງ gRPC request ໄປຫາ terminal
5. Terminal ສ້າງ market order ທິດທາງກົງກັນຂ້າມເພື່ອປິດ position
6. Sugar ກວດ return_code == 10009 (TRADE_RETCODE_DONE)
7. ສົ່ງ True ກັບເມື່ອສຳເລັດ ແລະ False ເມື່ອລົ້ມເຫຼວ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `close_position()` ເມື່ອ:**

- ຕ້ອງການອອກຈາກ position ທັງໝົດ
- ຕ້ອງການປິດເພື່ອຮັບກຳໄລ ຫຼືຕັດຂາດທຶນດ້ວຍຕົນເອງ
- ຕ້ອງການປິດ position ໃນກໍລະນີສຸກເສີນ
- ເມື່ອສິ້ນສຸດ session ເທຣດ ແລະຕ້ອງການປິດລ້າງ position

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການປິດ position ບາງສ່ວນ (ໃຊ້ `close_position_partial()`)
- ຕ້ອງການປິດ position ທັງໝົດ (ໃຊ້ `close_all_positions()`)
- position ຖືກປິດແລ້ວ

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ປິດ position ແບບພື້ນຖານ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"ເປີດ position ແລ້ວ: #{ticket}")

    # ປິດ position
    success = await sugar.close_position(ticket)

    if success:
        print(f"ປິດ position #{ticket} ສຳເລັດແລ້ວ")
    else:
        print(f"ປິດ position #{ticket} ບໍ່ສຳເລັດ")
```

### ຕົວຢ່າງ 2: ປິດໂດຍກວດກຳໄລ

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ position
    ticket = await sugar.buy_market(volume=0.1)

    # ຕິດຕາມກຳໄລ
    while True:
        profit = await sugar.get_floating_profit()
        print(f"ກຳໄລປັດຈຸບັນ: ${profit:.2f}")

        # ປິດເມື່ອກຳໄລ >= $50 ຫຼືຂາດທຶນ >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"ປິດ position ທີ່ກຳໄລ ${profit:.2f}")
                break
            else:
                print("ປິດບໍ່ສຳເລັດ, ກຳລັງລອງອີກຄັ້ງ...")

        await asyncio.sleep(5)
```

### ຕົວຢ່າງ 3: ປິດຫຼາຍ position

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດຫຼາຍ position
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"position {i+1}: #{ticket}")

    # ປິດ position ແຕ່ລະລາຍການ
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"ປິດ #{ticket} ແລ້ວ")
        else:
            print(f"ປິດ #{ticket} ບໍ່ສຳເລັດ")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ບໍ່ກວດຄ່າທີ່ສົ່ງກັບ**
```python
# ບໍ່ດີ: ຄິດວ່າການປິດຈະສຳເລັດສະເໝີ
await sugar.close_position(ticket)
# ຖ້າປິດບໍ່ສຳເລັດ position ອາດຍັງເປີດຢູ່!
```

**ວິທີແກ້:** ກວດຄ່າທີ່ສົ່ງກັບສະເໝີ
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"ປິດ position {ticket} ບໍ່ສຳເລັດ")
    # ຈັດການເມື່ອປິດບໍ່ສຳເລັດ (ລອງອີກ, ແຈ້ງເຕືອນ ແລະອື່ນໆ)
```

**ຂໍ້ຜິດພາດ 2: ພະຍາຍາມປິດ position ທີ່ປິດໄປແລ້ວ**
```python
# ປິດ position
await sugar.close_position(ticket)

# ERROR: ພະຍາຍາມປິດຊ້ຳອີກ
await sugar.close_position(ticket)  # ສົ່ງຄ່າ False ກັບ
```

**ວິທີແກ້:** ຕິດຕາມ position ທີ່ປິດແລ້ວ
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# ຄັ້ງຕໍ່ໄປ: ກວດກ່ອນປິດ
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ຄຳນຶງເຖິງສະພາບຕະຫຼາດ**
```python
# ຕະຫຼາດປິດໃນຊ່ວງທ້າຍອາທິດ
success = await sugar.close_position(ticket)  # ສົ່ງຄ່າ False ກັບ
```

**ວິທີແກ້:** ກວດເວລາເປີດປິດຕະຫຼາດ ຫຼືຈັດການກໍລະນີນີ້ໃຫ້ເໝາະສົມ
```python
success = await sugar.close_position(ticket)

if not success:
    # ອາດເປັນເພາະຕະຫຼາດປິດ, ມີບັນຫາການເຊື່ອມຕໍ່ ຫຼືສາເຫດອື່ນ
    print("ປິດບໍ່ສຳເລັດ - ກວດສະຖານະຕະຫຼາດ")
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ໃຊ້ try-except ເພື່ອຈັດການ error ໄດ້ຮັດກຸມ**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("ປິດ position ແລ້ວ")
    else:
        print("ການປິດສົ່ງຄ່າ False ກັບ")

except Exception as e:
    print(f"ເກີດ Exception ລະຫວ່າງປິດ: {e}")
```

**ເຄັດລັບ 2: ໃຊ້ຄູ່ກັບການກວດກຳໄລຂອງ position**
```python
# ອ່ານກຳໄລສຸດທ້າຍກ່ອນປິດ
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"ປິດແລ້ວ ກຳໄລ: ${profit:.2f}")
```

**ເຄັດລັບ 3: ປິດ position ຕາມ magic number**
```python
# ອ່ານ position ທັງໝົດ
positions_data = await sugar._service.get_opened_orders()

# ປິດສະເພາະ position ທີ່ມີ magic number ຕາມລະບຸ
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"ປິດ position magic {magic_to_close} ແລ້ວ: #{pos.ticket}")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [close_all_positions](close_all_positions.md) - ປິດ position ທີ່ເປີດຢູ່ທັງໝົດ
- [close_position_partial](close_position_partial.md) — ປິດ position ບາງສ່ວນ
- [buy_market](../4.%20Simple_Trading/buy_market.md) — ເປີດ position BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) — ເປີດ position SELL
