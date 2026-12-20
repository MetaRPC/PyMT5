# 取得所有未平倉部位 (`get_open_positions`)

> **Sugar 方法：** 回傳所有目前未平倉部位的清單。

**API 資訊：**

* **方法：** `sugar.get_open_positions()`
* **回傳：** 部位物件清單
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_open_positions(self)
```

---

## 🔽 輸入參數

無

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `list[PositionInfo]` | 所有未平倉部位的清單（若無則為空清單） |

---

## 🏛️ 要點

**它的功能：**

- 從終端機取得所有目前未平倉部位
- 以 Python 清單回傳
- 每個部位包含完整資訊 (ticket、symbol、volume、profit 等等)
- 若無部位開著則回傳空清單

**關鍵行為：**

- 回傳實際的部位物件（非摘要）
- 清單可能為空（無部位）
- 每個部位有：ticket、symbol、type、volume、price_open、profit、sl、tp 等等
- 依預設排序模式 (0) 排序

---

## ⚡ 幕後原理

```
MT5Sugar.get_open_positions()
    ↓ 呼叫
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 呼叫
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 終端機
    ↓ 回傳 position_infos 清單
```

**呼叫鏈：**

1. Sugar 以 sort_mode=0 呼叫 Service.get_opened_orders()
2. Service 轉發給 Account.opened_orders()
3. Account 傳送 gRPC 請求至終端機
4. 終端機回傳所有未平倉部位
5. Sugar 由 position_infos 轉換為 Python 清單
6. 回傳清單（可能為空）

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## 使用時機

**在以下情況使用 `get_open_positions()`：**

- 需要逐一處理所有部位
- 檢查部位詳細資料
- 建立自訂的部位篩選
- 監控所有進行中的交易

**不要在以下情況使用：**

- 只需要部位計數（使用 `count_open_positions()`）
- 只檢查部位是否存在（使用 `has_open_position()`）
- 只需要特定部位（使用 `get_position_by_ticket()`）

---

## 🔗 範例

### 範例 1：列出所有部位

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得所有部位
    positions = await sugar.get_open_positions()

    if not positions:
        print("沒有未平倉部位")
    else:
        print(f"未平倉部位: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"獲利: ${pos.profit:.2f}")

# 輸出:
# 未平倉部位: 3
# #123456: EURUSD 0.1 lots, 獲利: $12.50
# #123457: GBPUSD 0.05 lots, 獲利: -$5.30
# #123458: USDJPY 0.2 lots, 獲利: $25.80
```

### 範例 2：計算統計資料

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # 計算統計資料
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"部位總數: {len(positions)}")
        print(f"總手數: {total_volume} lots")
        print(f"總獲利: ${total_profit:.2f}")
        print(f"獲利中: {profitable}, 虧損中: {losing}")
```

### 範例 3：關閉所有獲利中的部位

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"已關閉 #{pos.ticket}，獲利 ${pos.profit:.2f}")

    print(f"已關閉 {closed_count} 個獲利中的部位")
```

---

## 常見陷阱

**陷阱 1：假設部位清單絕不為空**
```python
# 錯誤: 若無部位則當機
positions = await sugar.get_open_positions()
first_position = positions[0]  # 若為空則 IndexError
```

**解法：** 務必檢查清單是否為空
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("沒有部位開著")
```

**陷阱 2：迭代時修改**
```python
# 錯誤: 迭代時修改清單
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # 清單可能在迭代期間改變
```

**解法：** 迭代副本或先收集 ticket
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**陷阱 3：未處理部位型別**
```python
# 將所有部位都當成 BUY
for pos in positions:
    # pos.type 可能是 SELL！
    pass
```

**解法：** 檢查部位型別
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY 部位: {pos.symbol}")
    else:  # SELL
        print(f"SELL 部位: {pos.symbol}")
```

---

## 專業提示

**提示 1：依多重條件篩選**
```python
positions = await sugar.get_open_positions()

# 取得大額且獲利中的 EUR 部位
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"找到 {len(eur_profitable)} 個大額且獲利中的 EUR 部位")
```

**提示 2：依商品分組**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# 依商品將部位分組
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} 個部位, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**提示 3：依獲利排序**

```python
positions = await sugar.get_open_positions()

# 依獲利排序（遞減）
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("表現最佳者:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 另請參閱

- [get_position_by_ticket](get_position_by_ticket.md) - 取得特定部位
- [get_positions_by_symbol](get_positions_by_symbol.md) - 依商品篩選
- [count_open_positions](count_open_positions.md) - 取得部位計數
- [has_open_position](has_open_position.md) - 檢查是否有部位存在
