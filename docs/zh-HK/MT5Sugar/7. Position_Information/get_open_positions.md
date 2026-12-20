# 攞所有未平倉 (`get_open_positions`)

> **Sugar 方法：** 回傳所有而家未平倉的清單。

**API 資訊：**

* **方法：** `sugar.get_open_positions()`
* **回傳：** 倉位物件清單
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def get_open_positions(self)
```

---

## 🔽 輸入參數

冇

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `list[PositionInfo]` | 所有未平倉的清單（如果冇就係空清單） |

---

## 🏛️ 重點

**佢做啲咩：**

- 由終端機攞晒所有而家未平倉
- 以 Python list回傳
- 每個倉包含完整資訊 (ticket、symbol、volume、profit 等等)
- 如果冇有倉開住就回傳空清單

**重點行為：**

- 回傳實際的倉位物件（唔係摘要）
- 清單可能係空（冇倉）
- 每個倉有：ticket、symbol、type、volume、price_open、profit、sl、tp 等等
- 依預設排序模式 (0) 排序

---

## ⚡ 背後原理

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

1. Sugar 用 sort_mode=0 呼叫 Service.get_opened_orders()
2. Service 轉發畀 Account.opened_orders()
3. Account 傳送 gRPC 請求至終端機
4. 終端機回傳所有未平倉
5. Sugar 由 position_infos 轉做 Python 清單
6. 回傳清單（可能係空）

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## 幾時用

**以下情況適合用 `get_open_positions()`：**

- 需要逐個處理所有倉
- 檢查倉位詳情資料
- 建立自訂的部位篩選
- 監控所有做中的交易

**以下情況唔好用：**

- 只需要倉位數量（用 `count_open_positions()`）
- 淨係檢查倉位是否存在（用 `has_open_position()`）
- 只需要指定倉位（用 `get_position_by_ticket()`）

---

## 🔗 例子

### 例子 1：列出所有倉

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

    # 攞所有倉
    positions = await sugar.get_open_positions()

    if not positions:
        print("冇未平倉")
    else:
        print(f"未平倉: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"獲利: ${pos.profit:.2f}")

# 輸出：
# 未平倉: 3
# #123456: EURUSD 0.1 lots, 獲利: $12.50
# #123457: GBPUSD 0.05 lots, 獲利: -$5.30
# #123458: USDJPY 0.2 lots, 獲利: $25.80
```

### 例子 2：計統計資料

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
        # 計統計資料
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"倉總數: {len(positions)}")
        print(f"總手數: {total_volume} lots")
        print(f"總盈利: ${total_profit:.2f}")
        print(f"賺緊錢: {profitable}, 虧損中: {losing}")
```

### 例子 3：平晒賺緊錢的部位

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
                print(f"已平倉 #{pos.ticket}，盈利 ${pos.profit:.2f}")

    print(f"已平倉 {closed_count} 個賺緊錢的部位")
```

---

## 常見陷阱

**陷阱 1：以為倉位清單絕唔為空**
```python
# 錯： 如果冇倉則當機
positions = await sugar.get_open_positions()
first_position = positions[0]  # 若為空則 IndexError
```

**點搞：** 一定要檢查清單是否為空
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("冇有倉開住")
```

**陷阱 2：迭代時修改**
```python
# 錯： 迭代時修改清單
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # 清單可能喺迭代期間改變
```

**點搞：** 迭代副本或先收集 ticket
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**陷阱 3：未處理部位型別**
```python
# 將所有倉都當成 BUY
for pos in positions:
    # pos.type 可能是 SELL！
    pass
```

**點搞：** 檢查倉位型別
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY 部位: {pos.symbol}")
    else:  # SELL
        print(f"SELL 部位: {pos.symbol}")
```

---

## 實戰貼士

**貼士 1：依多個條件篩選**
```python
positions = await sugar.get_open_positions()

# 攞大額且賺緊錢的 EUR 部位
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"找到 {len(eur_profitable)} 個大額且賺緊錢的 EUR 部位")
```

**貼士 2：按商品分組**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# 按商品將部位分組
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} 個倉, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**貼士 3：依獲利排序**

```python
positions = await sugar.get_open_positions()

# 依獲利排序（遞減）
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("表現最好者:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 可以睇埋

- [get_position_by_ticket](get_position_by_ticket.md) - 攞指定倉位
- [get_positions_by_symbol](get_positions_by_symbol.md) - 按商品篩選
- [count_open_positions](count_open_positions.md) - 取得倉位數量
- [has_open_position](has_open_position.md) - 檢查有冇開倉
