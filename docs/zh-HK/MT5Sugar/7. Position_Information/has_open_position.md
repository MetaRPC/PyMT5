# 檢查有冇開倉 (`has_open_position`)

> **Sugar 方法：** 快速檢查有冇任何倉開住（可以選擇按商品篩選）。

**API 資訊：**

* **方法：** `sugar.has_open_position(symbol: Optional[str] = None)`
* **回傳：** 有倉開住就係 `True`，否則就係 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 按商品篩選 (None = 檢查任何商品) |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 有倉開住（符合篩選）就係 `True`，否則就係 `False` |

---

## 🏛️ 重點

**佢做啲咩：**

- 檢查有冇任何未平倉
- 可以選擇按商品篩選
- 回傳布林值 (True/False)
- 唔會攞完整詳細資料嘅有效率檢查

**重點行為：**

- 冇商品：檢查任何未平倉
- 有商品：淨係檢查該商品的部位
- 商品比對大細寫有分別
- 如果冇倉就回傳 False

---

## ⚡ 背後原理

```
MT5Sugar.has_open_position()
    ↓ 呼叫
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 檢查 len(position_infos) > 0
    ↓ 或 any(pos.symbol == symbol)
    ↓ 回傳布林值
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders()
2. 如果冇商品：檢查 position_infos 長度 > 0
3. 如果有提供商品：檢查有冇任何部位符合商品
4. 找到就回傳 True，否就回傳 False

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## 幾時用

**以下情況適合用 `has_open_position()`：**

- 操作前的快速檢查有冇倉
- 動作前驗證冇倉
- 依部位做條件邏輯
- 預先檢查

**以下情況唔好用：**

- 需要倉位數量（用 `count_open_positions()`）
- 需要倉位詳情資料（用 `get_open_positions()`）
- 需要指定倉位（用 `get_position_by_ticket()`）

---

## 🔗 例子

### 例子 1：開倉前檢查

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 淨係喺冇倉時開倉
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"已開倉 #{ticket}")
    else:
        print("已有未平倉，略過")
```

### 例子 2：指定商品檢查

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 檢查指定商品
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD 部位: {'是' if has_eurusd else '否'}")
    print(f"GBPUSD 部位: {'是' if has_gbpusd else '否'}")

    # 淨係喺冇 EURUSD 時開倉
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### 例子 3：等全部平倉

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 平晒部位
    await sugar.close_all_positions()

    print("等待所有倉平倉...")

    # 等直到冇倉剩下
    while await sugar.has_open_position():
        print("仍有未平倉...")
        await asyncio.sleep(2)

    print("所有倉已平倉")
```

---

## 常見陷阱

**陷阱 1：商品大細寫有分別**
```python
# 錯： 商品大小寫有分別
has_pos = await sugar.has_open_position("eurusd")
# 如果部位為 "EURUSD" 就回傳 False
```

**點搞：** 用大寫商品
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**陷阱 2：與計數混淆**
```python
# has_open_position 回傳 bool，而非計數
if await sugar.has_open_position():
    # 不知道有幾個倉
    pass
```

**點搞：** 若需要數量則用 count
```python
count = await sugar.count_open_positions()
print(f"有 {count} 個倉")
```

**陷阱 3：未 await（async 方法）**
```python
# 錯： 忘記 await
if sugar.has_open_position():  # 缺少 await
    pass
```

**點搞：** 一定要 await async 方法
```python
if await sugar.has_open_position():
    pass
```

---

## 實戰貼士

**貼士 1：快速預先檢查模式**
```python
# 常見模式: 動作前檢查
if await sugar.has_open_position("EURUSD"):
    print("已喺交易 EURUSD")
else:
    # 可以安心開倉新部位
    await sugar.buy_market("EURUSD", volume=0.1)
```

**貼士 2：多商品檢查**
```python
# 有效率咁檢查多個商品
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: 交易中")
    else:
        print(f"{symbol}: 冇倉")
```

**貼士 3：作為斷言用**
```python
# 喺測試之前確保冇倉
assert not await sugar.has_open_position(), "Must start with no positions"

# 執行測試邏輯
ticket = await sugar.buy_market(volume=0.01)

# 驗證倉已開
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 可以睇埋

- [count_open_positions](count_open_positions.md) - 取得倉位數量
- [get_open_positions](get_open_positions.md) - 攞晒所有倉
- [get_positions_by_symbol](get_positions_by_symbol.md) - 攞商品部位
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 全部平倉
