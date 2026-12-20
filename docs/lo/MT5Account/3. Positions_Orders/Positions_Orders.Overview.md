# MT5Account - ພາບລວມ position ແລະ order

> ຈັດການ position ທີ່ເປີດຢູ່, pending order ແລະຂໍ້ມູນການຊື້ຂາຍຍ້ອນຫຼັງ. ກວດເບິ່ງມູນຄ່າ tick ແລະວິເຄາະຜົນການຊື້ຂາຍ.

## 📁 ມີຫຍັງຢູ່ໃນກຸ່ມນີ້

* **[positions_total](./positions_total.md)** - ດຶງສະເພາະ **ຈຳນວນ** position ທີ່ເປີດຢູ່ (ກວດໄດ້ໄວ).
* **[opened_orders](./opened_orders.md)** - ດຶງ **ລາຍລະອຽດຄົບຖ້ວນ** ຂອງ pending order ແລະ position ທີ່ເປີດຢູ່ທັງໝົດ.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - ດຶງສະເພາະ **ticket ID** ຂອງ order/position ທີ່ເປີດຢູ່ (ເບົາກວ່າການດຶງລາຍລະອຽດຄົບຖ້ວນ).
* **[order_history](./order_history.md)** - ດຶງ **order ແລະ deal ຍ້ອນຫຼັງ** ໃນຊ່ວງເວລາທີ່ກຳນົດ ໂດຍແບ່ງໜ້າໄດ້.
* **[positions_history](./positions_history.md)** - ດຶງ **position ທີ່ປິດແລ້ວຍ້ອນຫຼັງ** ໂດຍກອງຕາມເວລາເປີດ.
* **[tick_value_with_size](./tick_value_with_size.md)** - ດຶງ **ມູນຄ່າ tick ແລະຂະໜາດສັນຍາ** ຂອງຫຼາຍ symbol (ໃຊ້ຄຳນວນ P/L).

---

## 📚 ບົດສອນທີລະຂັ້ນຕອນ

ຕ້ອງການຄຳອະທິບາຍລະອຽດພ້ອມແຍກອະທິບາຍ code ທີລະບັນທັດບໍ? ເບິ່ງຄູ່ມືເຫຼົ່ານີ້:

* **[positions_total - ວິທີເຮັດວຽກ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - ວິທີເຮັດວຽກ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - ວິທີເຮັດວຽກ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - ວິທີເຮັດວຽກ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - ວິທີເຮັດວຽກ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - ວິທີເຮັດວຽກ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 ສະຫຼຸບໃຫ້ເຂົ້າໃຈງ່າຍ

* **positions_total** - ນັບຈຳນວນ position ທີ່ເປີດຢູ່ໄດ້ໄວ (ບໍ່ດຶງລາຍລະອຽດ).
* **opened_orders** - ດຶງພາບລວມ **ຄົບຖ້ວນ** ຂອງ pending order ແລະ position ທີ່ເປີດຢູ່ທັງໝົດ.
* **opened_orders_tickets** - ດຶງສະເພາະ **ticket ID** (ເຮັດວຽກເບົາກວ່າການດຶງລາຍລະອຽດຄົບຖ້ວນ).
* **order_history** - ດຶງ **order/deal ທີ່ເກີດຜ່ານມາ** ໃນຊ່ວງວັນທີທີ່ກຳນົດ.
* **positions_history** - ດຶງ **position ທີ່ປິດແລ້ວ** ພ້ອມຂໍ້ມູນກຳໄລ/ຂາດທຶນ.
* **tick_value_with_size** - ດຶງ **ມູນຄ່າ tick** ເພື່ອຄຳນວນກຳໄລຕໍ່ pip.

> ຈື່ງ່າຍໆ: ຖ້າຕ້ອງການສະເພາະ **ຈຳນວນ** ໃຫ້ໃຊ້ `positions_total()`; ຖ້າຕ້ອງການ **ticket ID** ໃຫ້ໃຊ້ `opened_orders_tickets()`; ຖ້າຕ້ອງການ **ລາຍລະອຽດຄົບຖ້ວນ** ໃຫ້ໃຊ້ `opened_orders()`; ຖ້າຕ້ອງການ **ປະຫວັດ** ໃຫ້ໃຊ້ `order_history()` ຫຼື `positions_history()`.

---

## ເລືອກໃຊ້ແບບໄວ

| ສິ່ງທີ່ຕ້ອງການ                                          | ໃຊ້                       | ຜົນລັບ                    | input ສຳຄັນ                          |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| ນັບຈຳນວນ position ທີ່ເປີດຢູ່                              | `positions_total`         | PositionsTotalData (ຈຳນວນ) | *(ບໍ່ມີ)*                            |
| ລາຍລະອຽດຄົບຖ້ວນຂອງ order/position ທີ່ເປີດຢູ່                | `opened_orders`           | OpenedOrdersData (ລາຍການ)   | ວິທີຈັດລຽງ (ບໍ່ບັງຄັບ)                |
| ດຶງສະເພາະ ticket ID ຂອງລາຍການທີ່ເປີດຢູ່                      | `opened_orders_tickets`   | ລາຍການ ticket ID        | *(ບໍ່ມີ)*                            |
| ປະຫວັດ order ໃນຊ່ວງເວລາທີ່ກຳນົດ                  | `order_history`           | OrdersHistoryData          | from_dt, to_dt, ວິທີຈັດລຽງ, page     |
| ປະຫວັດ position ທີ່ປິດແລ້ວ                          | `positions_history`       | PositionsHistoryData       | sort_type, ຊ່ວງເວລາເປີດ, page    |
| ມູນຄ່າ tick ແລະຂະໜາດສັນຍາ                       | `tick_value_with_size`    | TickValueWithSizeData      | ລາຍຊື່ symbol                |

---

## ℹ️ ລິ້ງອ້າງອີງ ແລະຂໍ້ຄວນຮູ້

* **positions_total** - ວິທີທີ່ໄວທີ່ສຸດໃນການກວດວ່າມີ position ຫຼືບໍ່ (ດຶງສະເພາະຈຳນວນ ບໍ່ມີລາຍລະອຽດ).
* **opened_orders ກັບ opened_orders_tickets** - ຖ້າຕ້ອງການສະເພາະ ID ໃຫ້ໃຊ້ method ທີ່ດຶງ ticket ເພື່ອຮັບຂໍ້ມູນທີ່ເບົາກວ່າ.
* **order_history ກັບ positions_history** - order_history ດຶງ order/deal; positions_history ດຶງ position ທີ່ປິດແລ້ວ.
* **ການແບ່ງໜ້າ** - order_history ແລະ positions_history ຮອງຮັບການແບ່ງໜ້າເມື່ອຂໍ້ມູນມີຈຳນວນຫຼາຍ (ໃຊ້ parameter page ແລະ size).
* **ຕົວກອງເວລາ** - order_history ໃຊ້ເວລາປິດ; positions_history ໃຊ້ເວລາເປີດ.
* **ມູນຄ່າ tick** - ຈຳເປັນສຳລັບຄຳນວນ P/L ຕໍ່ pip/tick. ນຳໄປຄູນກັບການເຄື່ອນໄຫວຂອງ pip ແລະຂະໜາດ lot.
* **ຂະໜາດສັນຍາ** - ໂດຍທົ່ວໄປຄູ່ forex ຫຼັກມີຂະໜາດ 100,000 ແລະໂລຫະມີຂະໜາດ 100 (ຄ່າຈະແຕກຕ່າງຕາມ symbol).

---

## 🟢 ຕົວຢ່າງ code ແບບສັ້ນ

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# ດຶງຈຳນວນ position ທີ່ເປີດຢູ່
data = await account.positions_total()
print(f"ຈຳນວນ position ທີ່ເປີດຢູ່: {data.total_positions}")
```

```python
# ດຶງ order ແລະ position ທີ່ເປີດຢູ່ທັງໝົດ
data = await account.opened_orders()

print(f"order ທີ່ລໍຖ້າ: {len(data.opened_orders)}")
print(f"position ທີ່ເປີດຢູ່: {len(data.position_infos)}")

# ສະແດງ position
for pos in data.position_infos:
    print(f"position #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# ດຶງສະເພາະ ticket ID (ຂໍ້ມູນເບົາ)
data = await account.opened_orders_tickets()

print(f"ticket ຂອງ order: {data.opened_orders_tickets}")
print(f"ticket ຂອງ position: {data.opened_position_tickets}")
```

```python
# ດຶງປະຫວັດ order ຂອງ 7 ມື້ຫຼ້າສຸດ
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"order ທັງໝົດ: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"deal: ${item.history_deal.profit:.2f}")
```

```python
# ດຶງ position ທີ່ປິດໃນ 30 ມື້ຫຼ້າສຸດ
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"position ທີ່ປິດແລ້ວ: {len(data.history_positions)}")
print(f"ກຳໄລລວມ: ${total_profit:+.2f}")
```

```python
# ດຶງມູນຄ່າ tick ຂອງ symbol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: ມູນຄ່າ tick=${info.TradeTickValue:.2f}, "
          f"ຂະໜາດສັນຍາ={info.TradeContractSize:.0f}")
```

```python
# ກວດວ່າສາມາດເປີດ position ໃໝ່ໄດ້ຫຼືບໍ່ (ຂີດຈຳກັດ position)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] ເຖິງຂີດຈຳກັດ position ແລ້ວ!")
else:
    print(f"[OK] ຍັງສາມາດເປີດ position ເພີ່ມໄດ້ {max_positions - data.total_positions} ລາຍການ")
```

```python
# ຄຳນວນ P/L ລວມທີ່ຍັງລອຍຕົວ
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"P/L ລວມທີ່ຍັງລອຍຕົວ: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] ບັນຊີກຳລັງຂາດທຶນ")
```

```python
# ຕິດຕາມ position ໃໝ່
async def monitor_positions(interval: float = 5.0):
    """ຕິດຕາມການປ່ຽນແປງຂອງ position"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] ເປີດ position ໃໝ່: #{ticket}")
        for ticket in closed:
            print(f"[-] ປິດ position ແລ້ວ: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# ວິເຄາະຜົນການຊື້ຂາຍ
async def analyze_performance(days: int = 30):
    """ວິເຄາະຜົນການຊື້ຂາຍຂອງ N ມື້ຫຼ້າສຸດ"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nຜົນການຊື້ຂາຍ (ຍ້ອນຫຼັງ {days} ມື້):")
    print(f"  ລາຍການຊື້ຂາຍທັງໝົດ: {total}")
    print(f"  ໄດ້ກຳໄລ: {wins} ({win_rate:.1f}%)")
    print(f"  ຂາດທຶນ: {losses}")
    print(f"  ກຳໄລສຸດທິ: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# ຄຳນວນກຳໄລຕໍ່ pip ເພື່ອກຳນົດຂະໜາດ position
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """ຄຳນວນຂະໜາດ position ຕາມຄວາມສ່ຽງ"""
    # ດຶງມູນຄ່າ tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"ບໍ່ພົບ symbol {symbol}")

    info = data.symbol_tick_size_infos[0]

    # ສົມມຸດວ່າໃຊ້ 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 tick ຕໍ່ pip

    # ຄຳນວນຂະໜາດ lot
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"ການກຳນົດຂະໜາດ position ສຳລັບ {symbol}:")
    print(f"  ຄວາມສ່ຽງ: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pip")
    print(f"  ຂະໜາດ lot: {lots:.2f}")

    return lots

# ວິທີໃຊ້:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* **ຂໍ້ມູນບັນຊີ:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - ດຶງຍອດເງິນ, ມູນຄ່າທຶນ ແລະ leverage ຂອງບັນຊີ
* **ຂໍ້ມູນ symbol:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - ດຶງລາຄາແລະຄ່າກຳນົດຂອງ symbol
* **ການຊື້ຂາຍ:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ສົ່ງແລະຈັດການລາຍການຊື້ຂາຍ
