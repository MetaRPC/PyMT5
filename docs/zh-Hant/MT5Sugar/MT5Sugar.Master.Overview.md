# MT5Sugar - 主要總覽

> 用於 Python 中 MetaTrader 5 交易自動化的高階便利方法

**MT5Sugar** 包裝一個 `MT5Service` 實例（組合，而非繼承），並新增便利方法以：

- 以風險為基礎的部位大小計算（百分比風險、以 pip 為基礎的 SL/TP）
- 自動交易量與價格正規化
- 批次操作（平掉所有部位、管理多筆交易）
- 歷史分析與統計
- 交易前驗證與保證金檢查
- 即時 P/L 監控與部位追蹤
- 簡化的連線管理

---

## 依類別導覽

### 🔌 [01] 連線

**連線至 MT5 終端機並檢查連線狀態**

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `quick_connect()` | 使用叢集名稱連線（建議） | [文件](1.%20Connection/quick_connect.md) |
| `is_connected()` | 檢查是否已連線至 MT5 | [文件](1.%20Connection/is_connected.md) |
| `ping()` | 驗證連線是否存活 | [文件](1.%20Connection/ping.md) |

---

### 💰 [02] 帳戶屬性

**快速存取帳戶餘額與保證金指標**

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `get_balance()` | 帳戶餘額（僅已實現獲利） | [文件](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | 目前 Equity（餘額 + 浮動 P/L） | [文件](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | 目前已用保證金 | [文件](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | 可供新部位使用的保證金 | [文件](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | 保證金比率百分比（Equity / 保證金 x 100） | [文件](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | 所有未平倉部位的浮動獲利/虧損總和 | [文件](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | 一次呼叫取得完整的帳戶快照 | [文件](2.%20Account_Properties/get_account_info.md) |

**屬性語法：**

- `balance` -- 非同步屬性，等同於 `get_balance()` | [文件](2.%20Account_Properties/balance_property.md)

**資料結構：**

- `AccountInfo` -- login、balance、equity、profit、margin、free_margin、margin_level、leverage、currency、company、trade_allowed、trade_expert、server_name、server_time

---

### 💹 [03] 價格與報價

**使用目前市場價格**

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `get_bid()` | 商品目前的 BID 價格 | [文件](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | 商品目前的 ASK 價格 | [文件](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | 以價格單位計的目前 Spread（ASK - BID） | [文件](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | 完整的價格快照（bid、ask、spread、time） | [文件](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | 以逾時等待有效價格 | [文件](3.%20Prices_Quotes/wait_for_price.md) |

**資料結構：**

- `PriceInfo` -- symbol、bid、ask、spread、time

---

### 📦 [04] 簡單交易

**下不帶 SL/TP 的市價單與掛單**

#### 市價單

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `buy_market()` | 以目前 ASK 價格 BUY | [文件](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | 以目前 BID 價格 SELL | [文件](4.%20Simple_Trading/sell_market.md) |

#### 掛單

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- 在目前價格之下買進 | [文件](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- 在目前價格之上賣出 | [文件](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- 在目前價格之上買進（突破） | [文件](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- 在目前價格之下賣出（破底） | [文件](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] 附 SL/TP 的交易

**一次呼叫下附 Stop Loss 與 Take Profit 的訂單**

透過 `sl_pips` / `tp_pips` 參數同時支援絕對價格值與以 pip 為基礎的表示法。

#### 附 SL/TP 的市價單

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | 附 SL/TP 的 BUY（價格或 pips） | [文件](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | 附 SL/TP 的 SELL（價格或 pips） | [文件](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### 附 SL/TP 的掛單

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | 附 SL/TP 的 Buy Limit | [文件](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | 附 SL/TP 的 Sell Limit | [文件](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**範例：**
```python
# BUY EURUSD：50 pip SL，100 pip TP（1:2 R:R）
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] 部位管理

**修改與平掉既有部位**

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `close_position()` | 依 ticket 平掉整個部位 | [文件](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | 以指定交易量部分平倉 | [文件](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | 平掉所有未平倉部位（可選擇依商品） | [文件](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | 修改 SL 和/或 TP（傳入 None 以保留） | [文件](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | 僅修改 Stop Loss | [文件](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | 僅修改 Take Profit | [文件](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] 部位資訊

**查詢並分析未平倉部位**

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `get_open_positions()` | 取得所有未平倉部位 | [文件](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | 依 ticket 取得特定部位（找不到則為 None） | [文件](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | 取得特定商品的所有部位 | [文件](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | 檢查部位是否存在（可選擇依商品） | [文件](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | 未平倉部位總數 | [文件](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | 所有部位的浮動 P/L 總和 | [文件](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | 特定商品的浮動 P/L | [文件](7.%20Position_Information/get_profit_by_symbol.md) |

**資料結構：**

- `PositionInfo` -- ticket、symbol、volume、type、profit、sl、tp、open_price、open_time

---

### 📊 [08] 歷史與統計

**擷取交易歷史與績效分析**

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `get_deals()` | 指定期間的已平倉部位 | [文件](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | 指定期間的已實現 P/L 總和 | [文件](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | 完整的每日統計 | [文件](8.%20History_Statistics/get_daily_stats.md) |

**`get_deals()` 的便利包裝器：**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK（週一至今）
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**`get_profit()` 的便利包裝器：**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**資料結構：**

- `DailyStats` -- date、deals_count、profit、commission、swap、volume

---

### 🏷️ [09] 商品資訊

**商品屬性與交易條件**

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `get_symbol_info()` | 一次呼叫取得完整的商品參數 | [文件](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | 券商上所有可用商品的清單 | [文件](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | 檢查商品是否存在且可用 | [文件](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | 以 points 計的最小 SL/TP 距離 | [文件](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | 商品價格的小數精度 | [文件](9.%20Symbol_Information/get_symbol_digits.md) |

**資料結構：**

- `SymbolInfo` -- name、bid、ask、spread、digits、point、volume_min、volume_max、volume_step、contract_size

---

### 🛡️ [10] 風險管理

**部位大小計算、保證金計算與交易前驗證**

| 方法 | 說明 | 文件 |
|--------|-------------|---------------|
| `calculate_position_size()` | 依風險百分比自動計算手數 | [文件](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | 特定部位所需的保證金 | [文件](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | 透過 MT5 order_check 進行完整的交易前驗證 | [文件](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | 商品的最大可交易量 | [文件](10.%20Risk_Management/get_max_lot_size.md) |

**範例：**
```python
# 自動計算手數以 50 pip SL 承擔 2% 風險
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## 常見使用情境

### 1. 簡單市價單
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"部位已開立：#{ticket}")
```

### 2. 以 pips 設定 SL/TP 的市價單
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} 已開立（1:2 R:R）")
```

### 3. 以風險為基礎的部位大小計算
```python
symbol = "EURUSD"
risk_percent = 2.0      # 承擔餘額的 2% 風險
sl_pips = 50            # 50 pip stop loss

# 自動計算手數
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# 交易前驗證
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"無法交易：{reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"部位 #{ticket} 已開立（承擔 {risk_percent}%）")
```

### 4. 完整交易工作流程
```python
# 步驟 1：連線
await sugar.quick_connect("FxPro-MT5 Demo")

# 步驟 2：檢查商品
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol not available")

# 步驟 3：計算部位大小（承擔 2% 風險）
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# 步驟 4：驗證
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Cannot trade: {reason}")

# 步驟 5：交易
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"部位 #{ticket} 已開立")
```

### 5. 監控部位並在回撤時平倉
```python
total_profit = await sugar.get_total_profit()
print(f"浮動 P/L：${total_profit:.2f}")

if total_profit < -500:
    print("回撤 $500 -- 正在平掉所有部位")
    closed_count = await sugar.close_all_positions()
    print(f"已平掉 {closed_count} 個部位")
```

### 6. 每日績效報告
```python
info = await sugar.get_account_info()
print(f"帳戶：#{info.login}，餘額：${info.balance:.2f}，Equity：${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"今日 -- 成交：{stats.deals_count}，獲利：${stats.profit:.2f}")
```

### 7. 特定商品分析
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} 有未平倉部位：{has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} 浮動 P/L：${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"已為 {symbol} 平掉 {closed} 個部位")
```

### 8. 附驗證的掛單
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# 取得目前價格
price_info = await sugar.get_price_info(symbol)
print(f"目前 bid：{price_info.bid}，ask：{price_info.ask}")

# 驗證保證金
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Insufficient margin")

# 在目前價格之下下 Buy Limit
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit 已下單：#{ticket}")
```

### 9. 每週績效追蹤
```python
deals = await sugar.get_deals_this_week()
print(f"本週交易數：{len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"勝率：{win_rate:.1f}%")
    print(f"總獲利：${total_profit:.2f}")
```

### 10. 多商品投資組合
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("投資組合狀態")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}：{count} 個部位，P/L：${profit:.2f}")

print(f"\n浮動 P/L 總和：${total_floating:.2f}")
```

---

## 相關文件

- **MT5Account** -- 低階 gRPC/Proto 方法 | [MT5Account 總覽](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- 中階 service 層 | [MT5Service 總覽](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar**（本文件） -- 高階便利方法

---

## 架構

```
MT5Sugar（高階）  <-- 你在這裡
    |  簡化交易、風險管理、分析
    v
MT5Service（中階）
    |  型別轉換、逾時管理
    v
MT5Account（低階）
    |  直接的 gRPC/Protobuf 呼叫
    v
MetaTrader 5 終端機
```

**層級比較：**

| 特性 | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| 複雜度 | 低階 Proto | 中階型別化 | 高階便利 |
| 學習曲線 | 陡峭 | 中等 | 平緩 |
| 冗長程度 | 高 | 中 | 低 |
| 風險管理 | 手動 | 手動 | 內建 |
| 部位大小計算 | 手動 | 手動 | 自動 |
| SL/TP | 僅價格 | 僅價格 | Pips 或價格 |
| 使用情境 | 自訂包裝器 | 標準應用程式 | 交易機器人 |

---

## 慣例

- 所有方法皆為非同步 -- 務必使用 `await`
- 價格一律為絕對值（例如 1.08500），而非相對值
- 交易量一律以 lots 計（例如 0.1），而非貨幣單位
- **Points** -- 最小價格增量（5 位數：0.00001）
- **Pips** -- 標準交易者單位（5 位數：1 pip = 10 points = 0.0001）
- `sl_pips` / `tp_pips` 參數接受 pips
- `get_min_stop_level()` 回傳 points（非 pips）
- 逾時為內建（通常 5 秒） -- 無需指定
- 所有時間皆為 MT5 伺服器時間（非本地時間）
- 商品名稱區分大小寫 -- 請使用大寫（例如 "EURUSD"）
- `get_profit()` 回傳毛獲利 -- 不扣除 commission/swap。淨額請用 `get_daily_stats()`
- `get_deals()` 每次請求最多回傳 10,000 個部位 -- 大型日期範圍請分段

---

## 最佳實務

### 風險管理

```python
# 以風險為基礎的交易務必使用 calculate_position_size
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # 好

# 不要使用固定手數 -- 無法隨帳戶規模調整
# volume = 0.1  # 不好
```

### 交易前驗證

```python
# 交易前務必驗證
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"無法交易：{reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### 錯誤處理

```python
# 務必檢查錯誤
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"成功：#{ticket}")
except RuntimeError as e:
    print(f"交易失敗：{e}")
```

### 使用以 Pip 為基礎的方法

```python
# 偏好以 pip 為基礎的表示法（更直覺）
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # 好

# 而非手動計算價格（容易出錯）
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # 不好 -- 手動計算
```

### 連線管理

```python
# 交易前檢查連線
if not sugar.is_connected():  # is_connected() 是同步的（無 await）
    await sugar.quick_connect("FxPro-MT5 Demo")

# 以 ping 驗證
if not await sugar.ping():
    raise RuntimeError("Connection lost")
```

---

## 快速開始

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. 建立實例
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. 連線
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. 計算部位大小（承擔 2% 風險）
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. 驗證
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # 5. 以 pips 交易
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"部位 #{ticket} 已開立")
    print(f"風險：2% | SL：50 pips | TP：100 pips | R:R 1:2")
```

---

從 `buy_market_with_sltp()`、`calculate_position_size()` 與 `can_open_position()` 開始 -- 這三個方法涵蓋了 80% 的交易需求。
