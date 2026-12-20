# 依票號取得部位 (`get_position_by_ticket`)

> **Sugar 方法：** 依票號回傳特定部位。

**API 資訊：**

* **方法：** `sugar.get_position_by_ticket(ticket)`
* **回傳：** 部位物件，若找不到則為 `None`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 要尋找的部位票號 |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `PositionInfo \| None` | 找到則為部位物件，找不到則為 `None` |

---

## 🏛️ 要點

**它的功能：**

- 搜尋具有特定票號的部位
- 若找到則回傳完整部位資訊
- 若找不到部位則回傳 `None`
- 搜尋所有未平倉部位

**關鍵行為：**

- 找不到時回傳 None（非例外）
- 只搜尋未平倉部位（非已平倉）
- 回傳第一個符合項（ticket 是唯一的）
- 含所有欄位的完整部位物件

---

## ⚡ 幕後原理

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
2. Sugar 逐一處理 position_infos 清單
3. 比較每個 pos.ticket 與目標 ticket
4. 符合時回傳部位物件
5. 若找不到符合項則回傳 None

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## 使用時機

**在以下情況使用 `get_position_by_ticket()`：**

- 需要特定部位的詳細資料
- 已有先前操作取得的票號
- 檢查特定部位是否仍開著
- 監控特定交易

**不要在以下情況使用：**

- 需要所有部位（使用 `get_open_positions()`）
- 只檢查是否存在（使用 `has_open_position()`）
- 需要依商品取得部位（使用 `get_positions_by_symbol()`）

---

## 🔗 範例

### 範例 1：檢查部位狀態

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

    # 開立部位
    ticket = await sugar.buy_market(volume=0.1)
    print(f"已開立部位 #{ticket}")

    # 稍後: 取得部位詳細資料
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"找到部位:")
        print(f"  商品: {position.symbol}")
        print(f"  手數: {position.volume}")
        print(f"  獲利: ${position.profit:.2f}")
    else:
        print(f"找不到部位 #{ticket}（已經關閉？）")
```

### 範例 2：監控部位直到目標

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

    # 開立部位
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"監控部位 #{ticket} 直到獲利達 ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("部位已關閉（SL/TP 觸發或手動關閉）")
            break

        print(f"目前獲利: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("已達目標，關閉部位")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### 範例 3：驗證多個部位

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

    # 開立數個部位
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # 稍後: 驗證是否都仍開著
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"仍開著: {len(still_open)}")
    print(f"已關閉: {len(closed)}")
```

---

## 常見陷阱

**陷阱 1：未檢查 None**
```python
# 錯誤: 若部位已關閉則當機
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # 若為 None 則 AttributeError
```

**解法：** 務必檢查 None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("找不到部位")
```

**陷阱 2：使用錯誤的 ticket**
```python
# 來自下單的 ticket（掛單）
order_ticket = await sugar.buy_limit(price=1.0840)

# 錯誤: 掛單 ticket != 部位 ticket
position = await sugar.get_position_by_ticket(order_ticket)
# 在訂單成交前回傳 None
```

**解法：** 區分訂單與部位 ticket
```python
# 當限價單成交時，它會以相同的 ticket 成為部位
order_ticket = await sugar.buy_limit(price=1.0840)

# 等待訂單成交...
# 然後它成為部位
position = await sugar.get_position_by_ticket(order_ticket)
```

**陷阱 3：在緊密迴圈中重複呼叫**
```python
# 效率不佳: 重複取得所有部位
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # 每次迭代都取得所有部位
    await asyncio.sleep(0.1)  # 每秒 10 次！
```

**解法：** 使用合理的輪詢間隔
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # 每 5 秒一次
```

---

## 專業提示

**提示 1：快取部位資料**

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

**提示 2：跨操作追蹤部位**
```python
# 開立並追蹤部位
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# 一段時間後
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"自進場以來移動了 {pips_moved:.1f} pips")
```

**提示 3：批次檢查多個 ticket**

```python
async def check_tickets(sugar, tickets):
    """高效地檢查多個 ticket。"""
    # 一次取得所有部位
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # 在記憶體中篩選
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# 用法
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"在 {len(tickets)} 個中找到 {len(positions)} 個部位")
```

---

## 📚 另請參閱

- [get_open_positions](get_open_positions.md) - 取得所有部位
- [get_positions_by_symbol](get_positions_by_symbol.md) - 依商品篩選
- [has_open_position](has_open_position.md) - 檢查是否有部位存在
- [close_position](../6.%20Position_Management/close_position.md) - 關閉部位
