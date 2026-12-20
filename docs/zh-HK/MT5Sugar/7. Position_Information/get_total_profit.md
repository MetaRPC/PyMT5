# 攞總浮動盈利 (`get_total_profit`)

> **Sugar 方法：** 回傳所有未平倉的總未實現盈虧。

**API 資訊：**

* **方法：** `sugar.get_total_profit()`
* **回傳：** 總浮動 P&L，float
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def get_total_profit(self) -> float
```

---

## 🔽 輸入參數

冇

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `float` | 以帳戶貨幣計嘅總浮動盈虧（正值 = 獲利，負值 = 虧損） |

---

## 🏛️ 重點

**佢做啲咩：**

- 加總所有未平倉的盈虧
- 回傳總未實現 P&L
- 如果冇倉就回傳 0.0
- 以帳戶貨幣計 (USD, EUR 等等)

**重點行為：**

- 包含所有未平倉
- 正值 = 總盈利
- 負值 = 總虧損
- 如果冇倉就回傳 0.0（唔係 None）
- 僅浮動（未實現）P&L

---

## ⚡ 背後原理

```
MT5Sugar.get_total_profit()
    ↓ 呼叫
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 加總所有 pos.profit 值
    ↓ 回傳總和
```

**呼叫鏈：**

1. Sugar 呼叫 Service.get_opened_orders()
2. Sugar 逐個處理 position_infos
3. 加總每個倉的 pos.profit
4. 回傳總和

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## 幾時用

**以下情況適合用 `get_total_profit()`：**

- 監控整體帳戶表現
- 風險管理（虧損過高則全部平倉）
- 每日盈虧跟蹤
- 帳戶層面嘅 P&L 限額

**以下情況唔好用：**

- 需要指定商品的獲利（用 `get_profit_by_symbol()`）
- 需要已實現盈利（用歷史相關方法）
- 需要浮動盈利屬性（用 `get_floating_profit()`）

---

## 🔗 例子

### 例子 1：基本 P&L 檢查

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 攞總盈利
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"總盈利: ${total:.2f}")
    elif total < 0:
        print(f"總虧損: ${abs(total):.2f}")
    else:
        print("打和（保本）或冇倉")
```

### 例子 2：止蝕所有倉

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # 若虧損超過 $100 則全部平倉

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"而家 P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"已達最大虧損 (${total_profit:.2f})，平晒部位")
            closed = await sugar.close_all_positions()
            print(f"已平倉 {closed} 個倉")
            break

        await asyncio.sleep(5)
```

### 例子 3：盈利目標

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 開倉多個倉
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"監控總盈利達 ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"已達目標: ${total:.2f}")

            # 全部平倉並鎖住獲利
            await sugar.close_all_positions()
            break

        print(f"目前: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## 常見陷阱

**陷阱 1：與 floating_profit 屬性混淆**
```python
# 兩者功能一樣，但語法唔同
total1 = await sugar.get_total_profit()      # 方法
total2 = await sugar.get_floating_profit()   # 也是方法 (Account_Properties)

# 用 Account_Properties 群組的 get_floating_profit()
```

**陷阱 2：以為會為 None 而非 0**
```python
# 如果冇倉就回傳 0.0，而唔係 None
profit = await sugar.get_total_profit()

if profit:  # 0.0 為 falsy，但有效
    print("有盈虧")
```

**點搞：** 明確比較
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("無盈虧或冇倉")
```

**陷阱 3：用於已實現盈利**
```python
# 錯： get_total_profit() 淨係顯示未平倉
# 唔包含已平倉的獲利
profit = await sugar.get_total_profit()
# 呢個只係浮動（未實現）獲利
```

**點搞：** 用歷史相關方法取得已實現盈利
```python
# 浮動盈利（未平倉）
floating = await sugar.get_total_profit()

# 已實現盈利（今日已平倉）
# realized = await sugar.get_profit_today()

print(f"浮動: ${floating:.2f}")
# print(f"已實現: ${realized:.2f}")
```

---

## 實戰貼士

**貼士 1：計算獲利百分比**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"浮動 P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**貼士 2：與已用保證金比較**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"保證金回報率: {return_on_margin:+.2f}%")
```

**貼士 3：記錄獲利變化**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # 若變化 >= $1 則記錄
            print(f"P&L 已變化: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 可以睇埋

- [get_profit_by_symbol](get_profit_by_symbol.md) - 指定商品的獲利
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - 與 get_total_profit 相同
- [get_open_positions](get_open_positions.md) - 攞晒所有倉
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 全部平倉
