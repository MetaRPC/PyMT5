# 按 ticket取得倉位 (`get_position_by_ticket`)

> **Sugar 方法：** 按 ticket回傳指定倉位。

**API 資訊：**

* **方法：** `sugar.get_position_by_ticket(ticket)`
* **回傳：** 倉位物件，如果搵唔到就係 `None`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 要尋找嘅倉 ticket |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `PositionInfo \| None` | 找到就係倉位物件，搵唔到就係 `None` |

---

## 🏛️ 重點

**佢做啲咩：**

- 搜尋具有指定票號的部位
- 若找到就回傳完整倉位資料
- 如果搵唔到倉就回傳 `None`
- 搜尋所有未平倉

**重點行為：**

- 搵唔到時回傳 None（唔拋例外）
- 淨係搜尋未平倉（唔係已平倉）
- 回傳第一個符合項（ticket 是唯一的）
- 含所有欄位的完整倉位物件

---

## ⚡ 背後原理

```
MT5Sugar.get_position_by_ticket()
    ↓ 呼叫
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 逐一處理 position_infos
    ↓ 比對 ticket
    ↓ 回傳部位或 None
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders()
2. Sugar 逐個處理 position_infos 清單
3. 比較每個 pos.ticket 與目標 ticket
4. 符合時回傳倉位物件
5. 如果搵唔到符合項就回傳 None

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## 幾時用

**以下情況適合用 `get_position_by_ticket()`：**

- 需要指定倉位的詳細資料
- 已有先前操作取得的票號
- 檢查指定倉位是否仲開住
- 監控指定交易

**以下情況唔好用：**

- 需要所有倉（用 `get_open_positions()`）
- 淨係檢查是否存在（用 `has_open_position()`）
- 需要按商品取得部位（用 `get_positions_by_symbol()`）

---

## 🔗 例子

### 例子 1：檢查倉位狀態

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 開倉
    ticket = await sugar.buy_market(volume=0.1)
    print(f"已開倉 #{ticket}")

    # 遲啲: 取得倉位詳情資料
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"找到部位:")
        print(f"  商品: {position.symbol}")
        print(f"  手數: {position.volume}")
        print(f"  獲利: ${position.profit:.2f}")
    else:
        print(f"搵唔到倉位 #{ticket}（已經平倉？）")
```

### 例子 2：監控部位直到目標

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 開倉
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"監控倉位 #{ticket} 直到盈利達到 ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("倉已平倉（SL/TP 觸發或手動平倉）")
            break

        print(f"而家浮動盈利: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("已達目標，平倉")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### 例子 3：驗證多個倉

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 開倉數個倉
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # 遲啲: 驗證是否都仲開住
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"仲開住: {len(still_open)}")
    print(f"已平倉: {len(closed)}")
```

---

## 常見陷阱

**陷阱 1：未檢查 None**
```python
# 錯： 若倉已平倉則當機
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # 若為 None 則 AttributeError
```

**點搞：** 一定要檢查 None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("搵唔到倉")
```

**陷阱 2：用錯誤的 ticket**
```python
# 來自落單的 ticket（掛單）
order_ticket = await sugar.buy_limit(price=1.0840)

# 錯： 掛單 ticket != 倉位 ticket
position = await sugar.get_position_by_ticket(order_ticket)
# 喺訂單成交前回傳 None
```

**點搞：** 區分訂單同倉位 ticket
```python
# 當限價單成交時，佢會以相同的 ticket 成為部位
order_ticket = await sugar.buy_limit(price=1.0840)

# 等訂單成交...
# 跟住它成為部位
position = await sugar.get_position_by_ticket(order_ticket)
```

**陷阱 3：喺好密嘅迴圈中重複呼叫**
```python
# 唔夠有效率: 重複攞晒所有倉
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # 每次迭代都攞晒所有倉
    await asyncio.sleep(0.1)  # 每秒 10 次！
```

**點搞：** 用合理的輪詢間隔
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # 每 5 秒一次
```

---

## 實戰貼士

**貼士 1：快取部位資料**

```python
# 避免重複查詢
position = await sugar.get_position_by_ticket(ticket)

if position:
    # 將快取資料用於多項操作
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**貼士 2：跨操作跟蹤部位**
```python
# 開倉並跟蹤部位
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# 一段時間後
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"自進場以來移動了 {pips_moved:.1f} pips")
```

**貼士 3：批次檢查多個 ticket**

```python
async def check_tickets(sugar, tickets):
    """高效地檢查多個 ticket。"""
    # 一次攞晒所有倉
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # 喺記憶體中篩選
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# 用法
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"在 {len(tickets)} 個中找到 {len(positions)} 個倉")
```

---

## 📚 可以睇埋

- [get_open_positions](get_open_positions.md) - 攞晒所有倉
- [get_positions_by_symbol](get_positions_by_symbol.md) - 按商品篩選
- [has_open_position](has_open_position.md) - 檢查有冇開倉
- [close_position](../6.%20Position_Management/close_position.md) - 平倉
