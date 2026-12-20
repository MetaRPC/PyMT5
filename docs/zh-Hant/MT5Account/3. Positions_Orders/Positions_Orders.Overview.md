# MT5Account - 部位與訂單 - 總覽

> 管理未平倉部位、掛單與歷史交易資料。查詢 tick value 並分析交易績效。

## 📁 這裡有什麼

* **[positions_total](./positions_total.md)** - 未平倉部位的**僅計數**（輕量檢查）。
* **[opened_orders](./opened_orders.md)** - 所有掛單與未平倉部位的**完整明細**。
* **[opened_orders_tickets](./opened_orders_tickets.md)** - 已開啟訂單/部位的**僅 ticket ID**（比完整明細更輕量）。
* **[order_history](./order_history.md)** - 時間範圍內的**歷史訂單與成交**，支援分頁。
* **[positions_history](./positions_history.md)** - 依開倉時間篩選的**歷史已平倉部位**。
* **[tick_value_with_size](./tick_value_with_size.md)** - 多個商品的 **tick value 與合約規模**（用於 P/L 計算）。

---

## 📚 逐步教學

想要有逐行程式碼拆解的詳細說明嗎？請查看這些指南：

* **[positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 白話說明

* **positions_total** - 快速**計數**有多少部位開啟（無明細）。
* **opened_orders** - 取得所有掛單與未平倉部位的**完整快照**。
* **opened_orders_tickets** - 只取得 **ticket ID**（比完整明細更有效率）。
* **order_history** - 取得日期範圍內的**過往訂單/成交**。
* **positions_history** - 取得附帶獲利/虧損資料的**已平倉部位**。
* **tick_value_with_size** - 取得 **tick value** 以計算每 pip 的獲利。

> 經驗法則：只需要**計數** - `positions_total()`；需要 **ticket ID** - `opened_orders_tickets()`；需要**完整明細** - `opened_orders()`；需要**歷史資料** - `order_history()` 或 `positions_history()`。

---

## 快速選擇

| 若你需要                                              | 使用                      | 回傳                       | 主要輸入                            |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| 未平倉部位的計數                                      | `positions_total`         | PositionsTotalData（計數） | *(無)*                              |
| 已開啟訂單/部位的完整明細                             | `opened_orders`           | OpenedOrdersData（清單）   | 排序模式（選填）                    |
| 已開啟項目的僅 ticket ID                              | `opened_orders_tickets`   | ticket ID 清單             | *(無)*                              |
| 時間範圍內的歷史訂單                                  | `order_history`           | OrdersHistoryData          | from_dt、to_dt、排序模式、頁數      |
| 歷史已平倉部位                                        | `positions_history`       | PositionsHistoryData       | sort_type、開倉時間範圍、頁數       |
| tick value 與合約規模                                 | `tick_value_with_size`    | TickValueWithSizeData      | 商品名稱清單                        |

---

## ℹ️ 交叉參考與注意事項

* **positions_total** - 檢查是否有任何部位存在最快的方式（僅計數，無明細）。
* **opened_orders vs opened_orders_tickets** - 當你只需要 ID 時，使用 tickets 版本以取得較輕量的 payload。
* **order_history vs positions_history** - order_history 取得訂單/成交；positions_history 取得已平倉部位。
* **分頁** - order_history 與 positions_history 支援分頁以處理大型資料集（使用 page 與 size 參數）。
* **時間篩選** - order_history 使用平倉時間；positions_history 使用開倉時間。
* **tick value** - 計算每 pip/tick 的 P/L 時需要；乘以 pip 變動量與 lot size。
* **合約規模** - 主要外匯貨幣對通常為 100,000，金屬則為 100（依商品而異）。

---

## 🟢 最小範例片段

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# 取得未平倉部位的計數
data = await account.positions_total()
print(f"未平倉部位: {data.total_positions}")
```

```python
# 取得所有已開啟訂單與部位
data = await account.opened_orders()

print(f"掛單: {len(data.opened_orders)}")
print(f"未平倉部位: {len(data.position_infos)}")

# 顯示部位
for pos in data.position_infos:
    print(f"部位 #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# 只取得 ticket ID（輕量）
data = await account.opened_orders_tickets()

print(f"訂單 ticket: {data.opened_orders_tickets}")
print(f"部位 ticket: {data.opened_position_tickets}")
```

```python
# 取得最近 7 天的訂單歷史
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"訂單總數: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"成交: ${item.history_deal.profit:.2f}")
```

```python
# 取得最近 30 天的已平倉部位
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"已平倉部位: {len(data.history_positions)}")
print(f"總獲利: ${total_profit:+.2f}")
```

```python
# 取得商品的 tick value
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick Value=${info.TradeTickValue:.2f}, "
          f"合約規模={info.TradeContractSize:.0f}")
```

```python
# 檢查是否可開新部位（部位上限）
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] 已達部位上限！")
else:
    print(f"[OK] 還可開 {max_positions - data.total_positions} 個部位")
```

```python
# 計算總浮動 P/L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"總浮動 P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] 帳戶處於回檔")
```

```python
# 監控新部位
async def monitor_positions(interval: float = 5.0):
    """監控部位異動"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] 新部位: #{ticket}")
        for ticket in closed:
            print(f"[-] 已平倉部位: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# 分析交易績效
async def analyze_performance(days: int = 30):
    """分析最近 N 天的交易績效"""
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

    print(f"\n績效（最近 {days} 天）:")
    print(f"  總交易數: {total}")
    print(f"  勝: {wins} ({win_rate:.1f}%)")
    print(f"  負: {losses}")
    print(f"  淨獲利: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# 計算每 pip 獲利以用於部位大小計算
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """根據風險計算部位大小"""
    # 取得 tick value
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"找不到商品 {symbol}")

    info = data.symbol_tick_size_infos[0]

    # 假設為 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 每 pip 10 個 tick

    # 計算 lot size
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"{symbol} 的部位大小計算:")
    print(f"  風險: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lot size: {lots:.2f}")

    return lots

# 用法：
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 另請參閱

* **帳戶資訊：** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - 取得帳戶餘額、Equity、槓桿
* **商品資訊：** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - 取得商品價格與參數
* **交易操作：** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 下單與管理交易
