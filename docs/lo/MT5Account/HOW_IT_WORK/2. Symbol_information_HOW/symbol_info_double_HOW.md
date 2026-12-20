## symbol_info_double — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີອ່ານ **property ປະເພດຕົວເລກຂອງ symbol ຊື້ຂາຍ** ໂດຍໃຊ້ low-level asynchronous method `symbol_info_double()`.

ໃຊ້ method ນີ້ເພື່ອອ່ານພາຣາມິເຕີຂອງ symbol ທີ່ MetaTrader ເກັບເປັນຕົວເລກ floating-point: swap, Spread, ຂັ້ນລາຄາ, ໄລຍະຫ່າງຕ່ຳສຸດ ແລະລັກສະນະການຊື້ຂາຍອື່ນໆ.

ແຕ່ລະຄັ້ງທີ່ເອີ້ນ method ຈະ request **property ຕົວເລກສະເພາະໜຶ່ງຄ່າຂອງ symbol ໜຶ່ງລາຍການ**.

---

## ຊິກເນເຈີຂອງ method

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະຕ້ອງເອີ້ນດ້ວຍ `await`
* `symbol` — ຊື່ symbol ຊື້ຂາຍ (ຕົວຢ່າງ `"GBPUSD"`)
* `property` ລະບຸວ່າຈະອ່ານ **property ຕົວເລກລາຍການໃດຂອງ symbol**
* `deadline` ແລະ `cancellation_event` ໃຊ້ຄວບຄຸມເວລາເຮັດວຽກ
* method ຄືນ object ທີ່ມີຄ່າຂອງ property ຕົວເລກ

---

## 🧩 ຕົວຢ່າງ code — ອ່ານອັດຕາ swap ຂອງ symbol

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # ອ່ານ swap ສຳລັບ position ຝັ່ງ long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # ອ່ານ swap ສຳລັບ position ຝັ່ງ short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap ຂອງ {symbol}:")
    print(f"  long: {long_swap_data.value:.2f}")
    print(f"  short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_info_double()` ເພື່ອອ່ານຄ່າ swap ຂອງ position ຝັ່ງ long ແລະ short ສຳລັບ symbol ໜຶ່ງລາຍການ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ request property ຕົວເລກຂອງ symbol

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

ໃນຂັ້ນນີ້ ເຮັດ asynchronous call ໜຶ່ງຄັ້ງ.

* ສົ່ງຊື່ symbol ເຂົ້າ method
* argument ທີສອງລະບຸປະເພດ property ຕົວເລກ
* ສົ່ງ request ໄປຫາ terminal

ຜົນທີ່ຄືນມາແມ່ນ response object ທີ່ມີຄ່າ property.

---

### 2️⃣ ເອີ້ນອີກຄັ້ງເພື່ອອ່ານ property ອື່ນ

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

ເອີ້ນ method ອີກຄັ້ງ ແຕ່ປ່ຽນຄ່າ `property`.

ຂໍ້ຄວນຈື່:

* ແຕ່ລະ call request **property ພຽງໜຶ່ງຄ່າ**
* ບໍ່ cache ຄ່າໄວ້
* ອ່ານພາຣາມິເຕີແຕ່ລະຄ່າດ້ວຍ request ແຍກກັນ

---

### 3️⃣ ດຶງຄ່າຕົວເລກ

```python
long_swap_data.value
short_swap_data.value
```

object ທີ່ຄືນມາມີ field `value`.

* field ນີ້ເກັບຄ່າຂອງ property ຕົວເລກ
* ປະເພດຄ່າແມ່ນ `float`

ຫຼັງຈາກດຶງ `.value` ອອກມາແລ້ວ ສາມາດນຳຕົວເລກນີ້ໄປໃຊ້ເປັນຄ່າ Python ທົ່ວໄປໄດ້.

---

### 4️⃣ ນຳຂໍ້ມູນທີ່ອ່ານມາໄປໃຊ້

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

ນຳຄ່າທີ່ອ່ານມາມາລວມໃສ່ dictionary.

ເຮັດເຊັ່ນນີ້ເພື່ອໃຫ້ code ທີ່ເອີ້ນ method ນຳໄປໃຊ້ໄດ້ສະດວກ. ສ່ວນ `symbol_info_double()` ເອງ:

* ບໍ່ລວມ property ຫຼາຍຄ່າເຂົ້າກັນ
* ບໍ່ຕີຄວາມໝາຍຄ່າ
* ບໍ່ຮູ້ວ່າຈະນຳຄ່າໄປໃຊ້ແນວໃດ

---

## ສະຫຼຸບ

ໃນຕົວຢ່າງນີ້ ໃຊ້ `symbol_info_double()` ເປັນແຫຼ່ງອ່ານພາຣາມິເຕີຕົວເລກຂອງ symbol ຊື້ຂາຍ.

ເອີ້ນ method ຕາມຈຳນວນ property ທີ່ຕ້ອງການອ່ານ. ສ່ວນການປະມວນຜົນ ແລະລວມຂໍ້ມູນເຮັດໃນ code ຂອງຜູ້ໃຊ້.
