# 計未平倉數 (`count_open_positions`)

> **Sugar 方法：** 回傳未平倉的數量（可以選擇按商品篩選）。

**API 資訊：**

* **方法：** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **回傳：** 整數的倉位數量
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 按商品篩選 (None = 計算全部) |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `int` | 未平倉的數量（如果冇就係 0） |

---

## 🏛️ 重點

**佢做啲咩：**

- 計未平倉數
- 可以選擇按商品篩選
- 回傳整數計數
- 如果冇倉就回傳 0

**重點行為：**

- 冇商品：計算所有倉
- 有商品：只計算該商品
- 商品比對大細寫有分別
- 一律回傳整數（絕唔為 None）

---

## ⚡ 背後原理

```
MT5Sugar.count_open_positions()
    ↓ 呼叫
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 計算 len(position_infos)
    ↓ 或 sum(1 for pos if pos.symbol == symbol)
    ↓ 回傳計數
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders()
2. 如果冇商品：回傳 len(position_infos)
3. 如果有提供商品：計算符合的部位
4. 回傳整數計數

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## 幾時用

**以下情況適合用 `count_open_positions()`：**

- 需要倉位數量
- 限制最大部位數
- 監控倉位數量
- 統計與報表

**以下情況唔好用：**

- 淨係檢查是否存在（用 `has_open_position()`）
- 需要倉位詳情資料（用 `get_open_positions()`）
- 需要指定倉位（用 `get_position_by_ticket()`）

---

## 🔗 例子

### 例子 1：基本倉位數量

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 計算所有倉
    total = await sugar.count_open_positions()
    print(f"未平倉總數: {total}")

    # 按商品計算
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### 例子 2：限制最大部位數

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # 開倉前先檢查
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"已開倉 #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"已達最大部位數 ({max_positions})")
```

### 例子 3：指定商品限制

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # 計 EURUSD 部位
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"已開倉 {symbol} 倉位 ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"已達最大 {symbol} 部位數")
```

---

## 常見陷阱

**陷阱 1：商品大細寫有分別**
```python
# 錯： 商品大小寫有分別
count = await sugar.count_open_positions("eurusd")
# 如果部位為 "EURUSD" 就回傳 0
```

**點搞：** 用大寫商品
```python
count = await sugar.count_open_positions("EURUSD")
```

**陷阱 2：以為會為 None 而非 0**
```python
# count_open_positions 回傳 0，而唔係 None
count = await sugar.count_open_positions()

if count:  # 這可行（0 為 falsy）
    print("有倉")
```

**點搞：** 明確比較或用真假值
```python
# 兩者皆可
if count > 0:
    print("有倉")

if count:
    print("有倉")
```

**陷阱 3：未快取計數**
```python
# 唔夠有效率: 喺迴圈中重複計數
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # 每次迭代都攞晒所有倉
        pass
```

**點搞：** 若要多次檢查則快取計數
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # 用快取的值
        pass
```

---

## 實戰貼士

**貼士 1：部位容量檢查**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """取得還能開倉多少個部位。"""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# 用法
remaining = await get_remaining_capacity(sugar)
print(f"還能開倉 {remaining} 個倉")
```

**貼士 2：商品分布分析**
```python
# 分析各商品的部位分布
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} 個倉")
```

**貼士 3：等計數達到目標**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """等待部位計數達到預期。"""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"已達 {current} 個倉")
            break

        print(f"等緊... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 可以睇埋

- [has_open_position](has_open_position.md) - 檢查有冇開倉
- [get_open_positions](get_open_positions.md) - 攞晒所有倉
- [get_positions_by_symbol](get_positions_by_symbol.md) - 攞商品部位
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 全部平倉
