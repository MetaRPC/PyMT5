## order_calc_profit — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ low-level method `order_calc_profit()` ເພື່ອ **ຄຳນວນກຳໄລ ຫຼືຂາດທຶນທີ່ອາດເກີດຂຶ້ນກ່ອນດຳເນີນການຊື້ຂາຍ**.

ສຳຄັນ: ຕົວຢ່າງນີ້ **ບໍ່ໄດ້ດຳເນີນການຊື້ຂາຍໃດໆ**. method ນີ້ໃຊ້ສະເພາະຄຳນວນ — ເຮັດວຽກຄືເຄື່ອງຄຳນວນ ບໍ່ໄດ້ສົ່ງຄຳສັ່ງຊື້ຂາຍ.

ເປົ້າໝາຍຫຼັກຂອງຕົວຢ່າງ:

> ຄຳນວນອັດຕາສ່ວນ risk/reward ເພື່ອປະເມີນວ່າຄວນເຂົ້າຊື້ຂາຍຫຼືບໍ່ ກ່ອນເປີດ position.

---

## ຊິກເນເຈີຂອງ method

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous
* ບໍ່ເປີດການຊື້ຂາຍ
* ບໍ່ຈອງເງິນໄວ້
* ບໍ່ປ່ຽນ state ຂອງບັນຊີ
* ຄືນສະເພາະຄ່າກຳໄລ/ຂາດທຶນທີ່ຄຳນວນໄດ້

---

## 🧩 ຕົວຢ່າງ code — ຄຳນວນ risk/reward

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # SL 50 pip
        take_profit = 1.10100  # TP 100 pip

        # ຄຳນວນການຂາດທຶນທີ່ອາດເກີດ (ເມື່ອລາຄາເຖິງ SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # ຄຳນວນກຳໄລທີ່ອາດໄດ້ (ເມື່ອລາຄາເຖິງ TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  ລາຄາເຂົ້າ: {entry}")
        print(f"  SL: {stop_loss} (ຄວາມສ່ຽງ: ${risk:.2f})")
        print(f"  TP: {take_profit} (ຜົນຕອບແທນ: ${reward:.2f})")
        print(f"  ອັດຕາ R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ເຊື່ອມຕໍ່ ແລະຕັ້ງຄ່າ

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

ໃນຂັ້ນນີ້:

* ສ້າງ instance `MT5Account` ພ້ອມຂໍ້ມູນສຳລັບເຊື່ອມຕໍ່
* ເຊື່ອມຕໍ່ກັບ terminal MetaTrader 5 ຜ່ານ gRPC
* ລະບຸ symbol ສຳລັບ chart ຫຼັກຕອນ initialize

ນີ້ແມ່ນຂັ້ນຕອນເຊື່ອມຕໍ່ທົ່ວໄປທີ່ຕ້ອງເຮັດກ່ອນໃຊ້ງານ method ຕ່າງໆ.

---

### 2️⃣ ກຳນົດພາຣາມິເຕີການຊື້ຂາຍ

```python
entry = 1.10000
stop_loss = 1.09950  # SL 50 pip
take_profit = 1.10100  # TP 100 pip
```

ໃນຈຸດນີ້:

* ກຳນົດລາຄາເຂົ້າ (ລາຄາເປີດທີ່ວາງແຜນໄວ້)
* ຕັ້ງລະດັບ Stop Loss ໄວ້ 50 pip ຕ່ຳກວ່າລາຄາເຂົ້າ
* ຕັ້ງລະດັບ Take Profit ໄວ້ 100 pip ສູງກວ່າລາຄາເຂົ້າ

ຄ່າເຫຼົ່ານີ້ແມ່ນ **ຄ່າສົມມຸດ** ສຳລັບວາງແຜນເທົ່ານັ້ນ. ຍັງບໍ່ໄດ້ເປີດການຊື້ຂາຍ.

---

### 3️⃣ ຄຳນວນການຂາດທຶນທີ່ອາດເກີດ (risk)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

ສິ່ງສຳຄັນທີ່ຄວນເຂົ້າໃຈ:

* **ບໍ່ໄດ້ເປີດການຊື້ຂາຍຈິງ**
* ຄຳນວນຜົນທີ່ຈະເກີດຖ້າລາຄາຮອດ Stop Loss
* `open_price=entry` ແລະ `close_price=stop_loss` ຈຳລອງສະຖານະການຂາດທຶນສູງສຸດ
* ໃຊ້ `abs()` ເພາະຄ່າຂາດທຶນທີ່ຄືນມາເປັນຄ່າລົບ

request ນີ້ອະທິບາຍລາຍການທີ່ *ວາງແຜນໄວ້* ບໍ່ແມ່ນການດຳເນີນການຈິງ.

---

### 4️⃣ ຄຳນວນກຳໄລທີ່ອາດໄດ້ (reward)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

ໃນຂັ້ນນີ້:

* server ຄຳນວນກຳໄລຖ້າລາຄາເຖິງ Take Profit
* ໃຊ້ພາຣາມິເຕີການຊື້ຂາຍຊຸດເດີມ (symbol, ຂະໜາດຊື້ຂາຍ, ປະເພດ order)
* ປ່ຽນສະເພາະ `close_price` — ຄັ້ງນີ້ເປັນລະດັບ Take Profit
* ຜົນລັບເປັນຄ່າບວກ ເຊິ່ງແທນກຳໄລທີ່ອາດໄດ້

ຂັ້ນຕອນນີ້ບໍ່ປ່ຽນ state ຂອງບັນຊີ.

---

### 5️⃣ ຄຳນວນອັດຕາສ່ວນ risk/reward

```python
rr_ratio = reward / risk
```

code ຂອງຜູ້ໃຊ້ຈະ:

* ຫານກຳໄລທີ່ອາດໄດ້ດ້ວຍ risk ທີ່ອາດເກີດ
* ໄດ້ອັດຕາສ່ວນ Risk/Reward
* ຕົວຢ່າງ: ຖ້າກຳໄລ = $100 ແລະ risk = $50, R:R = 2.0 (ຫຼື 1:2)

API ບໍ່ໄດ້ເຂົ້າມາຈັດການຂັ້ນຕອນນີ້ — ມັນແມ່ນ logic ທາງທຸລະກິດລ້ວນໆ.

---

### 6️⃣ ສະແດງຜົນລັບ

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  ລາຄາເຂົ້າ: {entry}")
print(f"  SL: {stop_loss} (ຄວາມສ່ຽງ: ${risk:.2f})")
print(f"  TP: {take_profit} (ຜົນຕອບແທນ: ${reward:.2f})")
print(f"  ອັດຕາ R:R: 1:{rr_ratio:.2f}")
```

ຕົວຢ່າງຜົນທີ່ສະແດງ:

```
[RISK/REWARD ANALYSIS]
  ລາຄາເຂົ້າ: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  ອັດຕາ R:R: 1:2.00
```

ຜົນນີ້ສະແດງວ່າທຸກໆ $1 ທີ່ສ່ຽງ ອາດໄດ້ກຳໄລ $2 — ເປັນອັດຕາ risk/reward 1:2 ທີ່ໜ້າສົນໃຈ.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`order_calc_profit()`**:

* ຄຳນວນກຳໄລຢູ່ຝັ່ງ server
* ຄິດໄລ່ຕາມຄຸນສົມບັດຂອງ symbol, ຂະໜາດ lot ແລະການເຄື່ອນທີ່ຂອງລາຄາ
* ບໍ່ເປີດການຊື້ຂາຍ
* ບໍ່ມີຜົນຕໍ່ບັນຊີ

**code ຂອງຜູ້ໃຊ້**:

* ກຳນົດລາຄາເຂົ້າ, Stop Loss ແລະ Take Profit
* ຄຳນວນສອງຄັ້ງ (risk ແລະ reward)
* ແປຜົນທີ່ໄດ້
* ຕັດສິນໃຈຊື້ຂາຍຕາມອັດຕາ R:R

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງແນວທາງການຊື້ຂາຍທີ່ເປັນລະບົບ:

> **ວາງແຜນການຊື້ຂາຍ → ຄຳນວນ risk → ຄຳນວນ reward → ປະເມີນອັດຕາສ່ວນ → ຕັດສິນໃຈ**

method `order_calc_profit()` ມີໄວ້ສຳລັບຂັ້ນວາງແຜນໂດຍສະເພາະ ແລະຄວນໃຊ້ **ກ່ອນເປີດການຊື້ຂາຍ**, ບໍ່ແມ່ນຫຼັງຈາກນັ້ນ.

ວິທີນີ້ຊ່ວຍໃຫ້ຕັດສິນໃຈໂດຍມີຂໍ້ມູນປະກອບ ໂດຍບໍ່ສ່ຽງປ່ຽນ state ຂອງບັນຊີ.

**ຕົວຢ່າງການນຳໄປໃຊ້:**

* ຄຳນວນອັດຕາ risk/reward ກ່ອນເຂົ້າຊື້ຂາຍ
* ກວດວ່າແຜນການຊື້ຂາຍກົງກັບກົດຂອງຕົນຫຼືບໍ່ (ຕົວຢ່າງ: R:R ຂັ້ນຕ່ຳ 1:2)
* ຄຳນວນມູນຄ່າ pip ສຳລັບຂະໜາດ lot ທີ່ຕ່າງກັນ
* ປຽບທຽບກຳໄລຂອງ symbol ຕ່າງໆ
* ວາງແຜນວິທີອອກຈາກລາຍການຕາມກຳໄລ/ຂາດທຶນທີ່ຄາດໄວ້
