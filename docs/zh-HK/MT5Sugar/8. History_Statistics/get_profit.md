# 攞歷史盈利 (`get_profit`)

> **Sugar 方法：** 計算指定時間期間的總已實現盈虧。

**API 資訊：**

* **方法：** `sugar.get_profit(period, from_date, to_date)`
* **回傳：** 總盈利，float
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | 否 | `Period.TODAY` | 時間期間 enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | 否 | `None` | 起始日期（如果 period=CUSTOM 則必填） |
| `to_date` | `Optional[date]` | 否 | `None` | 結束日期（如果 period=CUSTOM 則必填） |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `float` | 以帳戶貨幣計嘅總已實現盈虧（正值 = 獲利，負值 = 虧損） |

---

## 🏛️ 重點

**佢做啲咩：**

- 攞期間內的已平倉
- 加總所有成交的 profit 欄位
- 回傳總已實現 P&L
- 如果冇成交就回傳 0.0

**重點行為：**

- 僅已平倉（已實現盈利）
- 同時包含獲利與虧損
- 唔會扣除 commission/swap（淨值用 `get_daily_stats`）
- 如果冇成交就回傳 0.0（唔係 None）

---

## ⚡ 背後原理

```
MT5Sugar.get_profit()
    ↓ 呼叫
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ 加總所有成交的 order.profit
    ↓ 回傳總和
```

**呼叫鏈：**

1. Sugar 呼叫 get_deals() 以取得部位
2. Sugar 加總所有倉的 order.profit 欄位
3. 回傳總和

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- 呼叫 get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## 方便方法

這些方法內部都會以唔同的期間呼叫 `get_profit()`：

```python
# 今日獲利
profit = await sugar.get_profit_today()
# 等同於: await sugar.get_profit(Period.TODAY)

# 本週獲利（星期一至今日）
profit = await sugar.get_profit_this_week()
# 等同於: await sugar.get_profit(Period.THIS_WEEK)

# 本月獲利
profit = await sugar.get_profit_this_month()
# 等同於: await sugar.get_profit(Period.THIS_MONTH)

# 自訂日期範圍
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## 幾時用

**以下情況適合用 `get_profit()`：**

- 快速檢查期間獲利
- 每日/每週/每月表現跟蹤
- 比較各期間的盈利能力
- 表現報表

**以下情況唔好用：**

- 需要成交詳細資料（用 `get_deals()`）
- 需要 commission/swap 明細（用 `get_daily_stats()`）
- 需要浮動盈利（用 `get_total_profit()`）

---

## 🔗 例子

### 例子 1：今日表現

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 攞今日獲利
    profit = await sugar.get_profit(Period.TODAY)
    # 或: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"今日獲利: ${profit:.2f}")
    elif profit < 0:
        print(f"今日虧損: ${abs(profit):.2f}")
    else:
        print("打和（保本）或今日無交易")

# 輸出：
# 今日獲利: $125.50
```

### 例子 2：每週進度跟蹤

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 攞本週獲利
    weekly = await sugar.get_profit_this_week()

    # 攞餘額以計算百分比
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"本週績效:")
    print(f"  獲利: ${weekly:.2f}")
    print(f"  回報率: {weekly_pct:+.2f}%")
```

### 例子 3：每月比較

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 比較最近 3 個月
    months = [
        ("一月", date(2024, 1, 1), date(2024, 1, 31)),
        ("二月", date(2024, 2, 1), date(2024, 2, 29)),
        ("三月", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("每月績效:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# 輸出：
# 每月表現:
#   一月: $+250.30
#   二月: $-45.20
#   三月: $+180.50
```

---

## 常見陷阱

**陷阱 1：與浮動盈利混淆**
```python
# get_profit() = 已實現盈利（已平倉）
realized = await sugar.get_profit_today()

# get_total_profit() = 浮動盈利（未平倉）
floating = await sugar.get_total_profit()

# 佢哋是唔同的！
print(f"已實現: ${realized:.2f}")
print(f"浮動: ${floating:.2f}")
```

**陷阱 2：以為會為 None 而非 0**
```python
# 如果冇交易就回傳 0.0，而唔係 None
profit = await sugar.get_profit_today()

if profit:  # 0.0 為 falsy，但有效
    print("有盈虧")
```

**點搞：** 明確比較
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"獲利: ${profit:.2f}")
elif profit < 0:
    print(f"虧損: ${abs(profit):.2f}")
else:
    print("無交易或打和（保本）")
```

**陷阱 3：未計入 commission/swap**
```python
# get_profit() 淨係加總 order.profit 欄位
# 唔會另外扣除 commission 與 swap
profit = await sugar.get_profit_today()
# 呢個係毛盈利，唔係淨值
```

**點搞：** 用 get_daily_stats 取得明細
```python
stats = await sugar.get_daily_stats()
print(f"毛盈利: ${stats.total_profit:.2f}")
print(f"佣金: ${stats.total_commission:.2f}")
print(f"swap: ${stats.total_swap:.2f}")
print(f"淨盈利: ${stats.net_profit:.2f}")
```

---

## 實戰貼士

**貼士 1：每日盈利目標**
```python
# 設定每日盈利目標
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"已達目標: ${profit:.2f}")

    # 當日停止交易
    await sugar.close_all_positions()
```

**貼士 2：比較今日與昨日**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"今日: ${today:.2f}")
print(f"昨日: ${yesterday:.2f}")
print(f"變化: ${change:+.2f}")
```

**貼士 3：各個星期的獲利**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """計算各星期幾的平均獲利。"""
    from collections import defaultdict

    # 攞上個月的資料
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=週一, 6=週日
        by_weekday[weekday].append(deal.profit)

    days = ['週一', '週二', '週三', '週四', '週五', '週六', '週日']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} 平均")
```

---

## 📚 可以睇埋

- [get_deals](get_deals.md) - 攞歷史成交（部位）
- [get_daily_stats](get_daily_stats.md) - 含 commission/swap 的完整每日統計
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - 浮動盈利（未平倉）
