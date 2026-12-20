# 攞歷史成交 (`get_deals`)

> **Sugar 方法：** 提取指定時間期間的已平倉（成交）。

**API 資訊：**

* **方法：** `sugar.get_deals(period, from_date, to_date)`
* **回傳：** 已平倉物件清單
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | 已平倉物件清單（如果冇成交就係空清單） |

---

## 🏛️ 重點

**佢做啲咩：**

- 從歷史取得已平倉
- 透過 Period enum 支援預先定義的期間
- 回傳完整倉位詳情資料 (ticket、symbol、profit、commission、swap 等等)
- 每次請求最多攞 10,000 個倉

**重點行為：**

- 用 positions_history（含 profit/commission/swap）
- 依開倉時間遞增排序
- 如果冇成交就回傳空清單
- CUSTOM 期間需要 from_date 與 to_date

---

## ⚡ 背後原理

```
MT5Sugar.get_deals()
    ↓ 將 period 轉換為 datetime 範圍
MT5Sugar._get_period_range()
    ↓ 呼叫
MT5Service.get_positions_history()
    ↓ 呼叫
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 將 Period enum 轉做 datetime 範圍
2. Sugar 以日期範圍呼叫 Service.get_positions_history()
3. Service 轉發畀 Account.positions_history()
4. Account 傳送 gRPC 請求至終端機
5. 回傳 history_positions 清單（最多 10,000 個）

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## 方便方法

這些方法內部都會以唔同的期間呼叫 `get_deals()`：

```python
# 今日成交
deals = await sugar.get_deals_today()
# 等同於: await sugar.get_deals(Period.TODAY)

# 昨日成交
deals = await sugar.get_deals_yesterday()
# 等同於: await sugar.get_deals(Period.YESTERDAY)

# 本週成交（星期一至今日）
deals = await sugar.get_deals_this_week()
# 等同於: await sugar.get_deals(Period.THIS_WEEK)

# 本月成交
deals = await sugar.get_deals_this_month()
# 等同於: await sugar.get_deals(Period.THIS_MONTH)

# 自訂日期範圍
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# 等同於: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## 幾時用

**以下情況適合用 `get_deals()`：**

- 分析交易歷史
- 計統計（勝率、平均獲利等等）
- 檢視過往交易
- 建立交易日誌

**以下情況唔好用：**

- 只需要獲利總額（用 `get_profit()`）
- 需要而家的未平倉（用 `get_open_positions()`）
- 需要即時資料（呢個係歷史資料）

---

## 🔗 例子

### 例子 1：今日成交

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 攞今日成交
    deals = await sugar.get_deals(Period.TODAY)
    # 或: deals = await sugar.get_deals_today()

    print(f"今日成交: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"獲利: ${deal.profit:.2f}")

# 輸出：
# 今日成交: 5
# #123456: EURUSD 0.1 lots, 獲利: $12.50
# #123457: GBPUSD 0.05 lots, 獲利: -$3.20
```

### 例子 2：本週表現

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 攞本週成交
    deals = await sugar.get_deals_this_week()

    if deals:
        # 計統計
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"本週績效:")
        print(f"  總交易筆數: {total_trades}")
        print(f"  勝率: {win_rate:.1f}%")
        print(f"  總 P&L: ${total_profit:.2f}")
```

### 例子 3：自訂日期範圍分析

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 攞 2024 年 1 月成交
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # 或: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # 按商品分析
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("2024 年 1 月按商品:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} 筆交易, ${profit:.2f}")
```

---

## 常見陷阱

**陷阱 1：CUSTOM 期間缺少 from_date/to_date**
```python
# 錯： CUSTOM 需要日期
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**點搞：** CUSTOM 一定要提供日期
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**陷阱 2：以為清單絕唔為空**
```python
# 錯： 如果冇成交則當機
deals = await sugar.get_deals_today()
first_deal = deals[0]  # 若為空則 IndexError
```

**點搞：** 檢查清單是否為空
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("今日無成交")
```

**陷阱 3：超過 10,000 個倉限制**
```python
# 攞整年的成交
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# 最多回傳 10,000 個倉
```

**點搞：** 分拆大的日期範圍
```python
# 對大範圍逐月取得成交
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## 實戰貼士

**貼士 1：計算勝率**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"勝率: {win_rate:.1f}%")
```

**貼士 2：找出最好/最差交易**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"最佳交易: #{best.ticket} ${best.profit:.2f}")
    print(f"最差交易: #{worst.ticket} ${worst.profit:.2f}")
```

**貼士 3：每單交易平均獲利**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"每單交易平均: ${avg_profit:.2f}")
```

---

## 📚 可以睇埋

- [get_profit](get_profit.md) - 攞期間內的總盈利
- [get_daily_stats](get_daily_stats.md) - 完整的每日統計
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - 而家部位
