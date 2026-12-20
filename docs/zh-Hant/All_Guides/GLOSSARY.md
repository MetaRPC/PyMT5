# PyMT5 詞彙表

> 專案特定的術語與概念。本詞彙表涵蓋 PyMT5 的架構、元件，以及整個程式碼庫中使用的交易自動化術語。

---

## 🏗️ 架構術語

### 三層架構

PyMT5 的核心設計模式，具有三個抽象層級：

- **第 1 層（MT5Account）：** 與 MT5 終端機的底層 gRPC 通訊
- **第 2 層（MT5Service）：** 帶有 dataclass 與 Python 型別的包裝方法
- **第 3 層（MT5Sugar）：** 帶有現成模式的高層便利方法

---

### MT5Account

**🔹 第 1 層 - 底層 API**

基礎層，透過 gRPC 協定直接存取 MT5 終端機。

**主要特性：**

- 對 MT5 終端機的原始 gRPC 呼叫
- 內建具韌性的連線與自動重連
- 使用 protobuf Request/Response 物件
- 完整控制、最高複雜度
- **43 個非同步方法**，涵蓋所有 MT5 操作
- 回傳 protobuf Data 物件
- 以指數退避自動重連
- 以 UUID 追蹤的工作階段管理

**何時使用：** 需要細緻控制、自訂整合、建構自訂包裝器的進階使用者。

**位置：** `package/MetaRpcMT5/mt5_account.py`（約 1900 行）——由 `MetaRpcMT5` 匯出的類別

**文件：** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 第 2 層 - 包裝器 API**

中間層，提供簡化的方法簽章，而無 proto 的複雜度。

**主要特性：**

- 回傳乾淨的 Python 型別（float、int、str、datetime）
- 自動解開 protobuf .data 包裝
- 將 Timestamp 轉換為 datetime 物件
- 型別轉換（proto 轉為 Python 基本型別/dataclass）
- 簡化的方法名稱
- 無自動正規化（由你控制精度）
- **37 個方法**，用於常見情境
- 主要用途：作為 MT5Sugar 的架構中介層

**價值分布：**

- ✅ **11 個高/非常高價值的方法** - 彙整多個 RPC 呼叫、複雜的 protobuf 解包、datetime 轉換

- ⚪ **25 個無/低價值的方法** - 直接透傳或簡單的單一欄位擷取

**何時使用：** 建構需要比 Sugar 更多控制、但比 MT5Account 更低複雜度的自訂策略。

**位置：** `src/pymt5/mt5_service.py`（1200+ 行）

**文件：** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 第 3 層 - 便利 API**

用於常見交易操作的高層 API。

**主要特性：**

- 可即時存取的屬性（`await sugar.balance`）
- 支援 context manager（`async with MT5Sugar(service) as sugar`）
- 以 enums 取代魔術數字（`Period.TODAY`、`OrderType.BUY`）
- 具智慧預設值的統一方法
- 單行操作
- 到處都有型別提示
- 最簡單的 API，會處理邊界情況
- 95% 使用情境的**最佳起點**
- **62 個方法 + 7 個屬性 = 共 69 個**

**主要功能：**

- `buy_market(symbol, volume)` - 一行開立部位
- `calculate_position_size(symbol, risk_percent, sl_pips)` - 依風險自動計算 volume
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - 以 pips 的 SL/TP 開倉
- `get_balance()`、`get_equity()` - 取得帳戶資訊的非同步方法
- `close_all_positions()` - 緊急出場

**何時使用：** 快速開發、原型開發、簡單策略、快速指令稿。

**位置：** `src/pymt5/mt5_sugar.py`（2100+ 行）

**文件：** [MT5Sugar 總覽](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python 特有概念

### Async/Await 模式
Python 內建的非同步程式設計模型。

**PyMT5 中的所有方法都是非同步的：**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 建立並連線
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # 所有非同步操作都必須使用 'await'
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# 執行非同步函式
asyncio.run(main())
```

**為什麼用非同步？**

- gRPC 呼叫的非阻塞 I/O
- 多個操作時效能更佳
- 能有效處理串流資料
- 網路操作的標準 Python 模式

**文件：** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Python 的結構化資料容器。

**MT5Service 使用 dataclass 來建立乾淨的資料結構：**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # 帳戶 login 號碼
    balance: float                                  # 帳戶餘額
    equity: float                                   # Equity（餘額 + 浮動 P&L）
    user_name: str                                  # 客戶名稱
    leverage: int                                   # 帳戶槓桿（例如 100）
    trade_mode: Any                                 # 交易模式（demo/real/contest）
    company_name: str                               # 經紀商公司名稱
    currency: str                                   # 存款貨幣
    server_time: Optional[datetime]                 # 伺服器時間
    utc_timezone_shift_minutes: int                 # UTC 時區偏移
    credit: float                                   # 信用額度
    margin: float                                   # 已用保證金
    free_margin: float                              # 可用保證金
    margin_level: float                             # 保證金比率 %
    profit: float                                   # 浮動 P&L

# 用法
summary = await service.get_account_summary()
print(f"餘額: {summary.balance}")  # 乾淨的屬性存取
print(f"時間: {summary.server_time}")  # 已經是 datetime 物件
```

**優點：**

- 供 IDE 自動完成的型別提示
- 乾淨的屬性存取（無需 dict 鍵）
- 自動的 __repr__ 與 __eq__
- 以 frozen=True 達成不可變

---

### 非同步產生器
Python 以非同步方式串流資料的方法。

**串流方法會回傳非同步產生器：**
```python
# 串流會回傳非同步產生器
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"時間: {tick.time}")

    # 隨時都能 break
    if some_condition:
        break

# 迴圈結束時自動清理
```

**關鍵規則：**

- 使用 `async for` 來消費資料
- 當你 break 時產生器會自動停止
- 不需要手動清理
- 可使用 `async with` 進行有範圍的串流

**帶逾時的範例：**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("處理逾時")
```

---

### ➕ 屬性
Python 看起來像簡單欄位的計算屬性。

**MT5Sugar 使用屬性以即時存取：**

```python
# 屬性 - 不需要括號！
balance = await sugar.balance       # 不是 sugar.get_balance()
equity = await sugar.equity         # 不是 sugar.get_equity()
margin = await sugar.margin         # 不是 sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# 全部都是非同步屬性
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**優點：**

- 更乾淨的語法
- 看起來像屬性存取
- 底層仍是非同步
- 更適合快速指令稿

---

### Context Manager
Python 用於自動清理資源的模式。

**MT5Sugar 支援 async with：**
```python
# 建立完整堆疊
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# 以 context manager 使用 sugar
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# 完成後清理
await account.disconnect()
```

**為什麼用 context manager？**

- 更乾淨的程式碼結構
- 標準的 Python 模式
- 有範圍的資源使用

**重要：需要手動清理**

完成後請呼叫 `await account.disconnect()`。它會關閉持久的 gRPC 連線（`account.channel`）並釋放資源：

- 關閉持久的 gRPC 連線
- 釋放網路資源
- 防止連線洩漏
- 避免退出時的 DEADLINE_EXCEEDED 錯誤

若沒有 `disconnect()`，連線會保持開啟，並可能在程式關閉時造成資源洩漏或錯誤。

**具適當清理的建議模式：**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 在這裡工作
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # 永遠要清理
```

---

## 📦 技術概念

### 自動正規化
自動將交易參數調整為符合經紀商需求。

**哪些會被正規化：**

- **數量：** 捨入到經紀商的 volume step（例如 0.01 lot）
- **價格：** 捨入到商品的 tick size/digits（例如 EURUSD 為 5 位小數）
- **Stop Loss / Take Profit：** 調整為符合商品精度

**在哪裡：** MT5 終端機本身會處理正規化（MT5Service 與 MT5Sugar 都受惠）

**範例：**
```python
# 你傳入：volume=0.0234
# 終端機正規化為：volume=0.02（若經紀商的 step 是 0.01）
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**必要時的手動正規化：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# 取得 volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# 捨入到 step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# 結果：0.02

# 取得商品 digits 以供價格正規化
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# 將價格捨入到 digits
price = 1.09876543
normalized_price = round(price, digits)
# 結果：1.09877（對 5 位數經紀商）
```

---

### 基於風險的數量計算

依美元風險而非固定手數計算部位規模。

**公式：** `volume = risk_amount / (stop_loss_pips * pip_value)`

**參數：**

- `risk_amount` - 你願意承擔風險的美元金額（例如 $50）
- `stop_loss_pips` - 到 SL 的距離，以 pips 計（例如 20 pips）
- 結果：若 SL 觸發恰好承擔 $50 風險的手數

**方法（MT5Sugar）：**

```python
# 為指定風險計算 volume
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% 風險、50 pip SL

# 以基於風險的計算進行 Buy
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**使用情境：** 在所有交易間維持一致的風險管理。

---

### Points 與 Pips
**Point：** 商品的最小價格變動（1 tick）。

**Pip：** 傳統外匯單位（多數貨幣對為 0.0001）。

**關係：**

- **5 位數經紀商：** 1 pip = 10 points（EURUSD：1.10000 到 1.10010 = 1 pip）
- **3 位數經紀商：** 1 pip = 1 point（USDJPY：110.00 到 110.01 = 1 pip）

**在 PyMT5 中：** 為了一致性，所有 API 都使用 **points**。

**轉換：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# 取得 point 大小
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# 對 5 位數經紀商 point = 0.00001

# 將 pips 轉換為 points
pips = 20
points = pips * 10  # 適用於 5 位數貨幣對
```

**為什麼用 points？** 它在所有商品間都通用（外匯、金屬、指數、加密貨幣）。

---

### 基於 Pip 的方法
供外匯交易者使用、以 pips 而非 points 運作的便利方法。

**方法（MT5Sugar）：**

```python
# 以 pips 表示 SL/TP 的市價單
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# 或使用別名：
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# 或使用別名：
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# 以 pips 表示 SL/TP 的掛單（需要絕對價格）
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**優點：**

- 以 pips 指定 SL/TP（外匯交易者熟悉）
- 自動轉換為價格
- 比手動計算更少錯誤

---

### 移動停損（Trailing Stop）

會朝獲利方向跟隨價格的動態 Stop Loss。

**運作方式：**

1. 部位以初始 SL 開立
2. 當獲利達到門檻時（例如 +40 pips）
3. SL 移至損益兩平或更好的位置
4. SL 以固定距離持續跟隨價格
5. 隨著價格朝有利方向移動而鎖定獲利

**實作範例：**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # 取得部位以檢查獲利
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # 美元
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # 適用於 5 位數

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # 只把 SL 往上移（對 BUY 部位）
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**使用情境：** 在趨勢市場中鎖定獲利。

---

### 對沖（Hedging）
開立反向部位以鎖定目前的獲利/虧損水準。

**運作方式：**

1. 主要部位開立（例如 BUY EURUSD 0.1 lot）
2. 價格對你不利（-50 pips）
3. 觸發對沖：SELL EURUSD 0.1 lot
4. 淨部位 = 0（虧損鎖定在 -50 pips）

**目的：**

- 鎖定虧損，而非在停損處平倉
- 在波動/新聞期間保護部位
- 等待更好的出場時機

**實作：**
```python
# 主要部位
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... 價格對你不利 ...

# 對沖
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# 淨部位 = 0，虧損已鎖定
```

**警告：** 並非所有經紀商/法規都允許對沖。美國經紀商通常不支援對沖。

---

### 掛單（Pending Order）
當價格達到指定水準時自動執行的訂單。

**類型：**

- **BUY LIMIT：** 在目前價格**下方**買進（預期回檔後上漲）
- **SELL LIMIT：** 在目前價格**上方**賣出（預期反彈後下跌）
- **BUY STOP：** 在目前價格**上方**買進（向上突破）
- **SELL STOP：** 在目前價格**下方**賣出（向下突破）

**方法（MT5Sugar）：**

```python
# 不含 SL/TP 的 Buy limit
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# 含 SL/TP 的 Buy limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# 不含 SL/TP 的 Sell stop
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# 含 SL/TP 的 Sell stop（沒有專用方法，使用 sell_stop + modify）
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC 與協定術語

### gRPC

使用 HTTP/2 的高效能 RPC（Remote Procedure Call，遠端程序呼叫）框架。

**在 PyMT5 中：**

- MT5Account 層會向 MT5 終端機送出 gRPC 請求
- 終端機執行 gRPC 伺服器（透過閘道設定）
- 所有操作都採用 Request/Response 模式
- 以 Async/await 達成非阻塞呼叫

**連線設定：**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**文件：** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - Google 的語言中立資料序列化格式。

**在 PyMT5 中：**

- 所有 MT5Account 方法都使用 protobuf Request/Response
- 由 .proto 檔案產生
- 高效的二進位序列化
- 型別安全的訊息結構

**範例：**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account 層級 - 已在內部解開 protobuf 回應
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# 回傳：float（例如 10000.0）
# 備註：此方法在回傳前會在內部擷取 res.data.requested_value

# MT5Service 層級 - 結果相同，只是方法名稱不同
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# 回傳：float（例如 10000.0）
```

**MT5Account 與 MT5Service 都回傳乾淨的 Python 型別（float、int、str），而非 protobuf 物件。**

---

### ℹ️ 回傳碼

代表操作成功/失敗的 protobuf 回傳碼。

**常見代碼：**

- **10009** = 成功（TRADE_RETCODE_DONE）
- **10008** = 掛單已下達（TRADE_RETCODE_PLACED）
- **10004** = 重新報價
- **10006** = 請求遭拒
- **10013** = 無效的請求
- **10014** = 無效的數量
- **10015** = 無效的價格
- **10016** = 無效的停損停利
- **10018** = 市場已收盤
- **10019** = 資金不足
- **10031** = 與交易伺服器沒有連線

**在交易操作中永遠要檢查 returned_code。**

**範例：**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"交易成功！Ticket: {result.order}")
elif result.returned_code == 10019:
    print("資金不足")
else:
    print(f"交易失敗: 代碼 {result.returned_code}")
```

**文件：** [回傳碼參考](RETURN_CODES_REFERENCE.md)

---

### 📡 串流模式
使用非同步產生器的即時資料串流。

**串流方法：**
```python
# 串流 tick 資料
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # 自動清理

# 串流交易事件
async for trade_data in account.on_trade():
    print(f"類型: {trade_data.type}")
    if trade_data.event_data:
        print(f"新訂單: {len(trade_data.event_data.new_orders)}")

# 串流部位獲利（每 500 毫秒輪詢一次）
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**關鍵規則：**

- 使用 `async for` 來消費串流
- break 以停止串流（自動清理）
- 不需要手動清理
- 可使用 asyncio.timeout 設定時間限制（Python 3.11+）

**帶逾時：**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # 最多 60 秒
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 及更早 - 改用 asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**文件：** [gRPC 串流管理](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ 交易術語

### 基本交易術語

每位交易者在使用 MT5 之前都必須了解的核心交易概念。

| 術語 | 說明 | 範例 / 細節 |
|------|-------------|-------------------|
| **Bid** | 經紀商向你**買進**的價格（你在 Bid 賣出） | EURUSD Bid: 1.10000 |
| **Ask** | 經紀商賣給你的價格（你在 Ask 買進） | EURUSD Ask: 1.10002 |
| **Spread** | Ask 與 Bid 之間的差額（經紀商的佣金） | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **做多 / Buy** | 開立一個 BUY 部位（價格上漲時獲利） | 在 1.10000 買進 EURUSD，於 1.10050 平倉 = +50 pips 獲利 |
| **做空 / Sell** | 開立一個 SELL 部位（價格下跌時獲利） | 在 1.10000 賣出 EURUSD，於 1.09950 平倉 = +50 pips 獲利 |
| **部位（Position）** | 可能產生獲利或虧損的未平倉交易（BUY 或 SELL） | 在 1.10000 BUY 0.1 lot EURUSD（目前獲利 +$50） |
| **訂單（Order）** | 開立部位的指令 | 市價單（立即）、掛單（於特定價格） |
| **市價單（Market Order）** | 以目前價格立即執行的訂單 | 以目前 Ask 價格 BUY EURUSD |
| **掛單（Pending Order）** | 當價格達到某個水準時自動觸發的訂單 | 在 1.09950 的 BUY LIMIT（當價格跌到該水準時） |
| **Lot / Volume** | 部位規模（1 lot = 100,000 單位的基礎貨幣） | 0.01 lot = 1,000 單位（micro lot） |
| **停損（Stop Loss，SL）** | 用於自動限制虧損而出場的價格水準 | 在 1.09950 的 SL 將虧損限制在 50 pips |
| **停利（Take Profit，TP）** | 用於自動獲利了結而出場的價格水準 | 在 1.10050 的 TP 鎖定 50 pips 獲利 |
| **Pip** | 價格變動的標準單位（多數外匯為 0.0001） | EURUSD: 1.10000 到 1.10001 = 1 pip |
| **Point** | 最小的價格變動（1 tick） | 對 5 位數經紀商：1 pip = 10 points |
| **槓桿（Leverage）** | 向經紀商借來的資本（例如 1:100） | 以 1:100，你用 $1,000 保證金控制 $100,000 |
| **保證金（Margin）** | 作為未平倉部位擔保而鎖定的資金 | 以 1:100 槓桿開 1 lot EURUSD = $1,000 保證金 |
| **可用保證金（Free Margin）** | 可用於開立新部位的資金 | 餘額 $10,000 - 保證金 $1,000 = 可用保證金 $9,000 |
| **餘額（Balance）** | 不考慮未平倉部位的帳戶資金 | 初始存款 + 已平倉交易的獲利/虧損 |
| **Equity** | 目前的帳戶價值（餘額 +/- 浮動獲利/虧損） | 餘額 $10,000 + 浮動獲利 $500 = Equity $10,500 |
| **Floating P/L** | 未平倉部位的未實現獲利/虧損 | 部位目前獲利 +$50（尚未平倉） |
| **保證金比率（Margin Level）** | Equity 對保證金的比率（%） | Equity $10,500 / 保證金 $1,000 = 1050% |
| **保證金追繳（Margin Call）** | 當保證金比率跌破門檻時的警告 | 經紀商在 100% 保證金比率時警告 |
| **Stop Out（強制平倉）** | 當保證金比率過低時強制平倉 | 經紀商在 50% 保證金比率時平倉 |
| **回撤（Drawdown）** | 從餘額/Equity 高點的下跌 | 高點 $11,000 到目前 $10,000 = $1,000 回撤（9.09%） |
| **滑價（Slippage）** | 預期價格與實際執行價格之間的差異 | 要求 1.10000，執行於 1.10003 = 3 pips 滑價 |

**對 API 使用至關重要：**

```python
# 取得價格
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# 取得帳戶狀態
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# 開立部位
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# 平倉部位
await sugar.close_position(buy_ticket)

# 修改 SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### 風險金額（Risk Amount）
若 Stop Loss 觸發，你願意承擔風險的美元金額。

**範例：** 每筆交易 $50 風險代表若 SL 觸發，你恰好虧損 $50。

**用於：**

```python
# 為 2% 風險、50 pip SL 計算 volume
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# 以基於風險的計算開倉
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# 恰好承擔餘額 2% 的風險
```

---

### 損益兩平（Breakeven）
將 Stop Loss 移至進場價格以消除風險。

**範例：**

- 進場：在 1.10000 BUY
- 價格漲到 1.10050（+50 pips 獲利）
- 將 SL 從 1.09950 移到 1.10000（損益兩平）
- 現在零風險：最差情況 = 損益兩平

**實作：**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### 網格交易（Grid Trading）
在目前價格上下以相等間隔放置多個掛單的策略。

**運作方式：**

1. 在目前價格下方放置 Buy Limit 單（例如每 20 pips）
2. 在目前價格上方放置 Sell Limit 單（例如每 20 pips）
3. 隨著價格震盪，訂單觸發並在 TP 平倉
4. 在盤整市場中效果最好

**範例：**
```
價格: 1.10000
Buy Limit: 1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limit: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**實作：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # 將 pips 轉換為 points

    # 在 Ask 下方的 Buy Limit
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # 在 Bid 上方的 Sell Limit
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**警告：** 高波動可能觸發許多訂單，增加曝險。

---

### 剝頭皮交易（Scalping）
獲利小（5-25 pips）、停損緊（10-20 pips）的快速交易策略。

**特性：**

- 持有時間非常短（數秒至數分鐘）
- 高勝率、每筆交易獲利小
- 風險:報酬 通常為 1:1 到 1:2
- 需要低 Spread

**實作：**
```python
# 以 10 pip SL、15 pip TP 做剝頭皮
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### 新聞交易（News Trading）
在重大新聞事件前於價格兩側放置訂單。

**運作方式：**

1. 新聞前：在上方放 Buy Stop + 在下方放 Sell Stop
2. 新聞發布：價格朝一個方向突破
3. 一筆訂單觸發，取消另一筆
4. 捕捉波動飆升

**範例：**
```
目前價格: 1.10000
Buy Stop: 1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
新聞 -> 價格飆升至 1.10050 -> Buy Stop 觸發 -> 取消 Sell Stop
```

**實作：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... 等待新聞 ...

# 備註：MT5Sugar 沒有 delete_order 方法
# 要取消掛單，請使用 MT5Service 或 MT5Account 層級的方法
```

**警告：** 新聞期間的滑價可能觸發兩筆訂單。

---

### 數量限制
經紀商對部位規模的限制。

**透過以下取得：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**用途：** 數量驗證。

**驗證：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # 捨入到 step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 設定術語

### settings.json

範例會從 **`examples/0_common/settings.json`** 讀取其設定——由 `examples/0_common/demo_helpers.py` 中的 `load_settings()` 載入的純 JSON。本專案中沒有 `.env` / 環境變數層。

**欄位：**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **必填**（由 `load_settings()` 驗證）：`user`、`password`、`grpc_server`、`mt_cluster`、`test_symbol`。
- **選填：** `api_key` — 會退回到 `MRPC_API_KEY` 環境變數，再退回到 `"TRIAL"`。
- `host`、`port` 與 `test_volume` 保留供參考，但 `load_settings()` / `create_and_connect_mt5()` **不會**讀取它們。

`grpc_server` 是 MetaRPC 閘道位址；`mt_cluster` 是傳給 `connect_by_server_name()` 的 MT5 伺服器名稱。

**用法：**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # 讀取 settings.json
account = await create_and_connect_mt5(config)  # 建構 MT5Account，接著 connect_by_server_name(server_name=config["mt_cluster"])
```

**警告：** `settings.json` 含有真實憑證——請勿將它納入 git（將它加入 `.gitignore`）。

---

## 跨元件術語

### 批次操作
一次對多個部位/訂單執行動作。

**方法（MT5Sugar）：**
```python
# 平倉所有部位
count = await sugar.close_all_positions()          # 所有部位
count = await sugar.close_all_positions("EURUSD")  # 只依商品
```

**備註：** 要刪除掛單，請使用 MT5Service 或 MT5Account 層級的方法。

**使用情境：** 緊急出場、工作階段結束清理、策略重置。

---

### 📝 歷史查詢
擷取過去的訂單與部位以供分析。

**方法（MT5Account）：**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# 取得訂單歷史
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# 取得部位歷史
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**使用情境：** 績效分析、交易日誌、策略驗證。

---

### 教學專案

PyMT5 的範例與輔助工具是教學素材與 API 示範，**並非**生產環境的交易系統。

**這意味著：**

- 研究程式碼與模式（可以）
- 依你的需求修改（可以）
- 在 demo 帳戶上測試（可以）
- 作為建構你策略的範本（可以）
- 不要原封不動地用在真錢上（不可以）
- 不要期待生產級的風險管理（不可以）
- 不要期待對所有邊界情況都有適當的 error 處理（不可以）

**請記住：** 這些是教學範例，不是經過實戰考驗的生產系統。

---

## Python 特有模式

### 例外處理
Python 處理 API error 的 error 處理機制。

**自訂例外：**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"連線失敗: {e}")
except ApiExceptionMT5 as e:
    print(f"API 錯誤: {e}")
```

**交易操作錯誤：**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"部位已開啟: ticket {ticket}")
except RuntimeError as e:
    # 若 returned_code != 10009，MT5Sugar 會拋出 RuntimeError
    print(f"交易失敗: {e}")
except Exception as e:
    print(f"非預期的錯誤: {e}")
```

---

### 型別提示
Python 用於提供更好 IDE 支援的選用靜態型別。

**所有 PyMT5 程式碼都使用型別提示：**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """取得帳戶餘額。"""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """以市價開立 BUY 部位。

    Returns:
        int: Ticket 號碼
    """
    pass
```

**優點：**

- IDE 自動完成
- 靜態型別檢查（mypy）
- 更好的文件
- 在執行期之前抓到錯誤

---

### 🧱 Enums
Python 用於具名常數的列舉型別。

**PyMT5 使用 enums 取代魔術數字：**
```python
# MT5Sugar enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# 取代魔術數字
order_type = OrderType.BUY  # 不是 0
period = Period.TODAY       # 不是 0

# 商品屬性
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # 不是 1
)

# 帳戶屬性
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # 不是 0
)
```

**文件：** [Enums 使用參考](ENUMS_USAGE_REFERENCE.md)

---

## 另請參閱

- **[MT5Account 主總覽](../MT5Account/MT5Account.Master.Overview.md)** - 完整的底層 API 參考
- **[MT5Service API 總覽](../MT5Service/MT5Service.Overview.md)** - 中層包裝器 API
- **[MT5Sugar API 參考](../MT5Sugar/MT5Sugar.Master.Overview.md)** - 高層 Sugar API
- **[gRPC 串流管理](GRPC_STREAM_MANAGEMENT.md)** - 串流訂閱指南
- **[回傳碼參考](RETURN_CODES_REFERENCE.md)** - 完整的回傳碼參考
- **[User Code 沙箱指南](USERCODE_SANDBOX_GUIDE.md)** - 如何撰寫自訂程式碼
- **[你的第一個專案](Your_First_Project.md)** - 設定與快速開始指南
- **[Enums 使用參考](ENUMS_USAGE_REFERENCE.md)** - 所有可用的 enums
- **[Protobuf 檢視器指南](PROTOBUF_INSPECTOR_GUIDE.md)** - 探索 protobuf 型別

---

「安全交易、乾淨地寫程式，願你的非同步函式永遠優雅地 await。」
