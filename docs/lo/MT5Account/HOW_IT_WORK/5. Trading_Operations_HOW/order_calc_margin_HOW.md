## order_calc_margin — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ low-level method `order_calc_margin()` ເພື່ອ **ປະເມີນຂະໜາດ position ທີ່ຮັບໄດ້ຕາມ risk ທີ່ກຳນົດ**.

ສຳຄັນ: ຕົວຢ່າງນີ້ **ບໍ່ໄດ້ດຳເນີນການຊື້ຂາຍໃດໆ**. ໃຊ້ method ນີ້ສະເພາະຄຳນວນ — ເຮັດວຽກຄືເຄື່ອງຄຳນວນ ບໍ່ໄດ້ສົ່ງຄຳສັ່ງຊື້ຂາຍ.

ເປົ້າໝາຍຫຼັກຂອງຕົວຢ່າງ:

> ປະເມີນວ່າສາມາດເປີດ position ຂະໜາດໃດໄດ້ ໂດຍບໍ່ໃຫ້ risk ຂອງບັນຊີເກີນຄ່າທີ່ກຳນົດ.

---

## ຊິກເນເຈີຂອງ method

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous
* ບໍ່ເປີດການຊື້ຂາຍ
* ບໍ່ຈອງເງິນໄວ້
* ບໍ່ປ່ຽນ state ຂອງບັນຊີ
* ຄືນສະເພາະຄ່າ margin ທີ່ຄຳນວນໄດ້

---

## 🧩 ຕົວຢ່າງ code — ກຳນົດຂະໜາດ position ຕາມ risk

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """ຄຳນວນຂະໜາດ position ຕາມເປີເຊັນ risk"""

    # ອ່ານພາບລວມຂໍ້ມູນບັນຊີ
    summary = await account.account_summary()

    # ຈຳນວນ risk ສູງສຸດທີ່ຍອມຮັບໄດ້ເປັນເງິນ
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"ກຳນົດຂະໜາດ position ຕາມ risk ສຳລັບ {symbol}:")
    print(f"  ຍອດເງິນໃນບັນຊີ: ${summary.account_balance:,.2f}")
    print(f"  ຄວາມສ່ຽງ: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # ກວດຂະໜາດຊື້ຂາຍທີ່ເປັນໄປໄດ້ຫຼາຍຄ່າ
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'ຂະໜາດ':<10} {'Margin':<15} {'% ຂອງຍອດເງິນ':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # ລາຄາທີ່ໃຊ້ຄຳນວນ
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ອ່ານຍອດເງິນໃນບັນຊີ

```python
summary = await account.account_summary()
```

ໃນຂັ້ນນີ້:

* ອ່ານຍອດເງິນໃນບັນຊີປັດຈຸບັນ
* ນຳຄ່ານີ້ໄປໃຊ້ເປັນຖານສຳລັບຄຳນວນ risk

ນີ້ແມ່ນຂໍ້ມູນຕົ້ນທາງ ບໍ່ແມ່ນການດຳເນີນການຊື້ຂາຍ.

---

### 2️⃣ ແປງ risk ຈາກເປີເຊັນເປັນຈຳນວນເງິນ

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

ຕົວຢ່າງ:

* ຍອດເງິນ = $10,000
* risk = 2%
* risk ທີ່ຍອມຮັບໄດ້ = $200

ນີ້ແມ່ນ **logic ທາງທຸລະກິດຂອງຜູ້ໃຊ້ລ້ວນໆ**, ບໍ່ແມ່ນສ່ວນໜຶ່ງຂອງ API.

---

### 3️⃣ ສ້າງລາຍການຊື້ຂາຍສົມມຸດ

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

ສິ່ງສຳຄັນທີ່ຄວນເຂົ້າໃຈ:

* **ບໍ່ໄດ້ເປີດການຊື້ຂາຍຈິງ**
* ໃຊ້ພາຣາມິເຕີເຫຼົ່ານີ້ສະເພາະຄຳນວນ
* `open_price` ສາມາດເປັນຄ່າສົມມຸດໄດ້

request ນີ້ອະທິບາຍລາຍການທີ່ *ວາງແຜນໄວ້* ບໍ່ແມ່ນການດຳເນີນການຈິງ.

---

### 4️⃣ ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້

```python
result = await account.order_calc_margin(request)
```

ໃນຂັ້ນນີ້:

* server ຄຳນວນ margin
* ພິຈາລະນາການຕັ້ງຄ່າບັນຊີ, symbol ແລະປະເພດ order
* ຄືນຄ່າຕົວເລກດຽວຄື `result.margin`

ຂັ້ນຕອນນີ້ບໍ່ປ່ຽນ state ຂອງບັນຊີ.

---

### 5️⃣ ປຽບທຽບກັບ risk ທີ່ຍອມຮັບໄດ້

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

ໃນຈຸດນີ້ code ຂອງຜູ້ໃຊ້ຈະ:

* ປຽບທຽບ margin ທີ່ຄຳນວນໄດ້ກັບ risk ທີ່ຍອມຮັບໄດ້
* ຕັດສິນວ່າຂະໜາດຊື້ຂາຍນີ້ເໝາະສົມຫຼືບໍ່

API ບໍ່ໄດ້ມີສ່ວນໃນຂັ້ນຕອນນີ້.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`order_calc_margin()`**:

* ຄຳນວນ margin ຢູ່ຝັ່ງ server
* ບໍ່ເປີດລາຍການຊື້ຂາຍ
* ບໍ່ມີຜົນຕໍ່ບັນຊີ

**code ຂອງຜູ້ໃຊ້**:

* ກຳນົດ risk
* ເລືອກຂະໜາດຊື້ຂາຍ
* ແປຜົນທີ່ໄດ້
* ຕັດສິນໃຈຊື້ຂາຍ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບທີ່ປອດໄພ ແລະຖືກຕ້ອງ:

> **ວາງແຜນການຊື້ຂາຍ → ຄຳນວນ margin → ປະເມີນ risk → ຕັດສິນໃຈ**

method `order_calc_margin()` ມີໄວ້ສຳລັບຂັ້ນວາງແຜນໂດຍສະເພາະ ແລະຄວນໃຊ້ **ກ່ອນເປີດການຊື້ຂາຍ**, ບໍ່ແມ່ນຫຼັງຈາກນັ້ນ.

ວິທີນີ້ຊ່ວຍໃຫ້ຕັດສິນໃຈໂດຍມີຂໍ້ມູນປະກອບ ໂດຍບໍ່ສ່ຽງປ່ຽນ state ຂອງບັນຊີ.
