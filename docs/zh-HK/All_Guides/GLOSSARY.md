# PyMT5 詞彙表

> 專案特定嘅術語同概念。本詞彙表涵蓋 PyMT5 嘅架構、元件，同埋成個程式碼庫用到嘅交易自動化術語。

---

## 🏗️ 架構術語

### 三層架構

PyMT5 嘅核心設計模式，有三個抽象層級：

- **第 1 層（MT5Account）：** 同 MT5 終端機嘅底層 gRPC 通訊
- **第 2 層（MT5Service）：** 帶 dataclass 同 Python 型別嘅包裝方法
- **第 3 層（MT5Sugar）：** 帶現成模式嘅高層便利方法

---

### MT5Account

**🔹 第 1 層 - 底層 API**

基礎層，透過 gRPC 協定直接存取 MT5 終端機。

**主要特性：**

- 對 MT5 終端機嘅原始 gRPC 呼叫
- 內建穩陣連線同自動重連
- 用 protobuf Request/Response 物件
- 完整控制、最高複雜度
- **43 個非同步方法**，涵蓋所有 MT5 操作
- 回傳 protobuf Data 物件
- 以指數退避自動重連
- 以 UUID 追蹤嘅工作階段管理

**幾時用：** 需要細緻控制、自訂整合、砌自訂包裝器嘅進階用家。

**位置：** `package/MetaRpcMT5/mt5_account.py`（約 1900 行）——由 `MetaRpcMT5` 匯出嘅類別

**文件：** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 第 2 層 - 包裝器 API**

中間層，提供簡化嘅方法簽章，唔使理 proto 嘅複雜度。

**主要特性：**

- 回傳乾淨嘅 Python 型別（float、int、str、datetime）
- 自動解開 protobuf .data 包裝
- 將 Timestamp 轉換為 datetime 物件
- 型別轉換（proto 轉為 Python 基本型別/dataclass）
- 簡化嘅方法名稱
- 冇自動正規化（精度由你控制）
- **37 個方法**，畀常見情境用
- 主要用途：做 MT5Sugar 嘅架構中介層

**價值分布：**

- ✅ **11 個高/非常高價值嘅方法** - 彙整多個 RPC 呼叫、複雜嘅 protobuf 解包、datetime 轉換

- ⚪ **25 個無/低價值嘅方法** - 直接透傳或者簡單嘅單一欄位擷取

**幾時用：** 砌要比 Sugar 更多控制、但又比 MT5Account 低複雜度嘅自訂策略。

**位置：** `src/pymt5/mt5_service.py`（1200+ 行）

**文件：** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 第 3 層 - 便利 API**

畀常見交易操作用嘅高層 API。

**主要特性：**

- 可即時存取嘅屬性（`await sugar.balance`）
- 支援 context manager（`async with MT5Sugar(service) as sugar`）
- 用 enums 取代魔術數字（`Period.TODAY`、`OrderType.BUY`）
- 有聰明預設值嘅統一方法
- 單行操作
- 到處都有型別提示
- 最簡單嘅 API，會處理邊界情況
- 95% 用途嘅**最佳起點**
- **62 個方法 + 7 個屬性 = 共 69 個**

**主要功能：**

- `buy_market(symbol, volume)` - 一行開倉
- `calculate_position_size(symbol, risk_percent, sl_pips)` - 按風險自動計 volume
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - 用 pips 指定 SL/TP 開倉
- `get_balance()`、`get_equity()` - 攞帳戶資訊嘅非同步方法
- `close_all_positions()` - 緊急出場

**幾時用：** 快速開發、起 prototype、簡單策略、快速腳本。

**位置：** `src/pymt5/mt5_sugar.py`（2100+ 行）

**文件：** [MT5Sugar 總覽](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python 特有概念

### Async/Await 模式
Python 內建嘅非同步程式設計模型。

**PyMT5 入面所有方法都係非同步嘅：**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 建立同連線
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # 所有非同步操作都要用 'await'
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# 跑非同步函式
asyncio.run(main())
```

**點解要用非同步？**

- gRPC 呼叫嘅非阻塞 I/O
- 多個操作嗰陣效能更好
- 可以有效處理串流資料
- 網路操作嘅標準 Python 模式

**文件：** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Python 嘅結構化資料容器。

**MT5Service 用 dataclass 砌乾淨嘅資料結構：**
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
print(f"餘額: {summary.balance}")  # 乾淨嘅屬性存取
print(f"時間: {summary.server_time}")  # 已經係 datetime 物件
```

**優點：**

- 畀 IDE 自動完成嘅型別提示
- 乾淨嘅屬性存取（唔使 dict 鍵）
- 自動嘅 __repr__ 同 __eq__
- 用 frozen=True 做到不可變

---

### 非同步產生器
Python 用非同步方式串流資料嘅做法。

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

- 用 `async for` 嚟消費資料
- 你一 break，產生器就會自動停
- 唔使手動清理
- 可以用 `async with` 做有範圍嘅串流

**帶逾時嘅範例：**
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
Python 睇落好似簡單欄位嘅計算屬性。

**MT5Sugar 用屬性做即時存取：**

```python
# 屬性 - 唔使加括號！
balance = await sugar.balance       # 唔係 sugar.get_balance()
equity = await sugar.equity         # 唔係 sugar.get_equity()
margin = await sugar.margin         # 唔係 sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# 全部都係非同步屬性
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**優點：**

- 語法更乾淨
- 睇落好似屬性存取
- 底層仍然係非同步
- 更啱快速腳本

---

### Context Manager
Python 用嚟自動清理資源嘅模式。

**MT5Sugar 支援 async with：**
```python
# 砌完整堆疊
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

# 用 context manager 包住 sugar
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# 做完之後清理
await account.disconnect()
```

**點解要用 context manager？**

- 程式碼結構更乾淨
- 標準 Python 模式
- 有範圍嘅資源使用

**重要：要自己手動清理**

做完之後請呼叫 `await account.disconnect()`。佢會關閉持久嘅 gRPC 連線（`account.channel`）同釋放資源：

- 關閉持久嘅 gRPC 連線
- 釋放網路資源
- 防止連線洩漏
- 避免退出時嘅 DEADLINE_EXCEEDED 錯誤

如果冇 `disconnect()`，連線會一直開住，亦可能喺程式關閉時造成資源洩漏或者錯誤。

**具適當清理嘅建議模式：**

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

    # 喺呢度做嘢
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # 一定要清理
```

---

## 📦 技術概念

### 自動正規化
自動將交易參數調整到符合經紀商要求。

**哪些會被正規化：**

- **數量：** 捨入到經紀商嘅 volume step（例如 0.01 lot）
- **價格：** 捨入到商品嘅 tick size/digits（例如 EURUSD 為 5 位小數）
- **Stop Loss / Take Profit：** 調整為符合商品精度

**喺邊度：** MT5 終端機本身會處理正規化（MT5Service 同 MT5Sugar 都受惠）

**範例：**
```python
# 你傳入：volume=0.0234
# 終端機正規化為：volume=0.02（若經紀商嘅 step 係 0.01）
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**必要時嘅手動正規化：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# 攞 volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# 捨入到 step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# 結果：0.02

# 攞商品 digits 做價格正規化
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

### 基於風險嘅數量計算

按美元風險而唔係固定手數去計倉位大細。

**公式：** `volume = risk_amount / (stop_loss_pips * pip_value)`

**參數：**

- `risk_amount` - 你肯承擔風險嘅美元金額（例如 $50）
- `stop_loss_pips` - 到 SL 嘅距離，以 pips 計（例如 20 pips）
- 結果：如果 SL 觸發，就會剛好承擔 $50 風險嘅手數

**方法（MT5Sugar）：**

```python
# 為指定風險計算 volume
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% 風險、50 pip SL

# 用按風險計出嚟嘅手數做 Buy
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**適用場景：** 喺所有交易之間保持一致嘅風險管理。

---

### Points 同 Pips
**Point：** 商品嘅最小價格變動（1 tick）。

**Pip：** 傳統外匯單位（多數貨幣對為 0.0001）。

**關係：**

- **5 位數經紀商：** 1 pip = 10 points（EURUSD：1.10000 到 1.10010 = 1 pip）
- **3 位數經紀商：** 1 pip = 1 point（USDJPY：110.00 到 110.01 = 1 pip）

**喺 PyMT5 入面：** 為咗一致，所有 API 都用 **points**。

**轉換：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# 攞 point 大小
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# 對 5 位數經紀商 point = 0.00001

# 將 pips 轉換為 points
pips = 20
points = pips * 10  # 適用於 5 位數貨幣對
```

**點解要用 points？** 佢喺所有商品之間都通用（外匯、金屬、指數、加密貨幣）。

---

### 基喺 Pip 嘅方法
畀外匯交易者用、以 pips 而唔係 points 運作嘅便利方法。

**方法（MT5Sugar）：**

```python
# 以 pips 表示 SL/TP 嘅市價單
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# 或者用別名：
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# 或者用別名：
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# 以 pips 表示 SL/TP 嘅掛單（要絕對價格）
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**優點：**

- 用 pips 指定 SL/TP（外匯交易者好熟）
- 自動轉換為價格
- 比手動計算更少錯誤

---

### 移動停損（Trailing Stop）

會跟住價格朝盈利方向行嘅動態 Stop Loss。

**運作方式：**

1. 倉位以初始 SL 開倉
2. 當盈利達到門檻時（例如 +40 pips）
3. SL 移至損益兩平或更好嘅位置
4. SL 以固定距離持續跟隨價格
5. 隨著價格朝有利方向移動而鎖定獲利

**實作範例：**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # 攞倉位檢查盈利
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

**適用場景：** 喺趨勢市場鎖定獲利。

---

### 對沖（Hedging）
開反向倉去鎖定而家嘅盈利/蝕損水平。

**運作方式：**

1. 主要倉位開好（例如 BUY EURUSD 0.1 lot）
2. 價格對你不利（-50 pips）
3. 觸發對沖：SELL EURUSD 0.1 lot
4. 淨倉位 = 0（蝕損鎖喺 -50 pips）

**目嘅：**

- 鎖定蝕損，而唔係在停損處平倉
- 喺波動/新聞期間保護倉位
- 等待更好嘅出場時機

**實作：**
```python
# 主要倉位
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... 價格對你不利 ...

# 對沖
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# 淨倉 = 0，蝕損已鎖定
```

**警告：** 並唔係所有經紀商/法規都容許對沖。美國經紀商通常唔支援對沖。

---

### 掛單（Pending Order）
價錢去到指定水平就會自動執行嘅訂單。

**類型：**

- **BUY LIMIT：** 喺現價**下面**買入（預期回調之後再升）
- **SELL LIMIT：** 喺現價**上面**賣出（預期反彈之後再跌）
- **BUY STOP：** 喺現價**上面**買入（向上突破）
- **SELL STOP：** 喺現價**下面**賣出（向下突破）

**方法（MT5Sugar）：**

```python
# 不含 SL/TP 嘅 Buy limit
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# 含 SL/TP 嘅 Buy limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# 不含 SL/TP 嘅 Sell stop
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# 含 SL/TP 嘅 Sell stop（冇專用方法，用 sell_stop + modify）
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC 同協定術語

### gRPC

使用 HTTP/2 嘅高效能 RPC（Remote Procedure Call，遠端程序呼叫）框架。

**喺 PyMT5 入面：**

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

Protocol Buffers - Google 嘅語言中立資料序列化格式。

**喺 PyMT5 入面：**

- 所有 MT5Account 方法都用 protobuf Request/Response
- 由 .proto 檔案產生
- 高效嘅二進位序列化
- 型別安全嘅訊息結構

**範例：**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account 層級 - 已喺內部解開 protobuf 回應
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# 回傳：float（例如 10000.0）
# 備註：此方法喺回傳前會喺內部擷取 res.data.requested_value

# MT5Service 層級 - 結果相同，只係方法名稱不同
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# 回傳：float（例如 10000.0）
```

**MT5Account 同 MT5Service 都回傳乾淨嘅 Python 型別（float、int、str），而唔係 protobuf 物件。****

---

### ℹ️ 回傳碼

代表操作成功/失敗嘅 protobuf 回傳碼。

**常見代碼：**

- **10009** = 成功（TRADE_RETCODE_DONE）
- **10008** = 掛單已下達（TRADE_RETCODE_PLACED）
- **10004** = 重新報價
- **10006** = 請求遭拒
- **10013** = 無效嘅請求
- **10014** = 無效嘅數量
- **10015** = 無效嘅價格
- **10016** = 無效嘅停損停利
- **10018** = 市場已收盤
- **10019** = 資金不足
- **10031** = 同交易伺服器冇連線

**交易操作一定要檢查 returned_code。**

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
使用非同步產生器嘅即時資料串流。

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

# 串流倉位盈利（每 500 毫秒輪詢一次）
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**關鍵規則：**

- 用 `async for` 嚟消費串流
- break 以停止串流（自動清理）
- 唔使手動清理
- 可以用 asyncio.timeout 設定時間限制（Python 3.11+）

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

每位交易者喺用 MT5 之前一定要識嘅核心交易概念。

| 術語 | 說明 | 範例 / 細節 |
|------|-------------|-------------------|
| **Bid** | 經紀商向你**買入**嘅價（你喺 Bid 賣出） | EURUSD Bid: 1.10000 |
| **Ask** | 經紀商賣畀你嘅價（你喺 Ask 買入） | EURUSD Ask: 1.10002 |
| **Spread** | Ask 同 Bid 嘅差價（經紀商佣金） | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **做多 / Buy** | 開 BUY 倉（價升就有利） | 1.10000 買入 EURUSD，1.10050 平倉 = +50 pips 盈利 |
| **做空 / Sell** | 開 SELL 倉（價跌就有利） | 1.10000 賣出 EURUSD，1.09950 平倉 = +50 pips 盈利 |
| **倉位（Position）** | 可能賺可能蝕嘅未平倉交易（BUY 或 SELL） | 1.10000 BUY 0.1 lot EURUSD（而家浮盈 +$50） |
| **訂單（Order）** | 開倉指令 | 市價單（即時）、掛單（指定價） |
| **市價單（Market Order）** | 按現價即時執行嘅訂單 | 按現時 Ask 價 BUY EURUSD |
| **掛單（Pending Order）** | 價到某個水平就自動觸發嘅訂單 | 1.09950 BUY LIMIT（價跌到該位時） |
| **Lot / Volume** | 倉位大細（1 lot = 100,000 單位基礎貨幣） | 0.01 lot = 1,000 單位（micro lot） |
| **停損（Stop Loss，SL）** | 自動止蝕出場嘅價位 | 1.09950 SL 將蝕損限喺 50 pips |
| **停利（Take Profit，TP）** | 自動食利出場嘅價位 | 1.10050 TP 鎖定 50 pips 盈利 |
| **Pip** | 價格變動嘅標準單位（多數外匯係 0.0001） | EURUSD: 1.10000 到 1.10001 = 1 pip |
| **Point** | 最細價格變動（1 tick） | 5 位數經紀商：1 pip = 10 points |
| **槓桿（Leverage）** | 向經紀商借嘅資本（例如 1:100） | 1:100 下，你用 $1,000 保證金控制 $100,000 |
| **保證金（Margin）** | 為未平倉倉位鎖起嘅擔保資金 | 1:100 槓桿開 1 lot EURUSD = $1,000 保證金 |
| **可用保證金（Free Margin）** | 仲可以開新倉嘅資金 | 餘額 $10,000 - 保證金 $1,000 = 可用保證金 $9,000 |
| **餘額（Balance）** | 唔計未平倉嘅帳戶資金 | 初始存款 + 已平倉交易嘅盈虧 |
| **Equity** | 而家帳戶價值（餘額 +/- 浮動盈虧） | 餘額 $10,000 + 浮動盈利 $500 = Equity $10,500 |
| **Floating P/L** | 未平倉嘅未實現盈虧 | 倉位而家 +$50（未平倉） |
| **保證金比率（Margin Level）** | Equity 對保證金嘅比率（%） | Equity $10,500 / 保證金 $1,000 = 1050% |
| **保證金追繳（Margin Call）** | 保證金比率跌穿門檻時嘅警告 | 經紀商喺 100% 保證金比率時警告 |
| **Stop Out（強制平倉）** | 保證金比率太低時強制平倉 | 經紀商喺 50% 保證金比率時平倉 |
| **回撤（Drawdown）** | 由餘額/Equity 高位回落 | 高位 $11,000 到而家 $10,000 = $1,000 回撤（9.09%） |
| **滑價（Slippage）** | 預期價同實際成交價之間嘅差距 | 落單 1.10000，成交 1.10003 = 3 pips 滑價 |

**用 API 好重要：**

```python
# 攞價
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# 攞帳戶狀態
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# 開倉
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# 平倉
await sugar.close_position(buy_ticket)

# 修改 SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### 風險金額（Risk Amount）
若 Stop Loss 觸發，你肯承擔風險嘅美元金額。

**範例：** 每筆交易 $50 風險代表若 SL 觸發，你恰好蝕損 $50。

**用法：**

```python
# 為 2% 風險、50 pip SL 計算 volume
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# 以基於風險嘅計算開倉
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# 恰好承擔餘額 2% 嘅風險
```

---

### 損益兩平（Breakeven）
將 Stop Loss 移到入場價，消除風險。

**範例：**

- 進場：喺 1.10000 BUY
- 價格漲到 1.10050（+50 pips 盈利）
- 將 SL 從 1.09950 移到 1.10000（損益兩平）
- 而家零風險：最差情況 = 打和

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
喺現價上下用相等間距掛多張單嘅策略。

**運作方式：**

1. 喺現價下面掛 Buy Limit（例如每 20 pips）
2. 喺現價上面掛 Sell Limit（例如每 20 pips）
3. 隨著價格震盪，訂單觸發並喺 TP 平倉
4. 喺橫行市最好使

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

    # 喺 Ask 下方嘅 Buy Limit
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # 喺 Bid 上方嘅 Sell Limit
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**警告：** 高波動可能觸發許多訂單，增加曝險。

---

### 剝頭皮交易（Scalping）
盈利小（5-25 pips）、停損緊（10-20 pips）嘅快速交易策略。

**特性：**

- 持有時間非常短（數秒至數分鐘）
- 高勝率、每筆交易盈利小
- 風險:報酬 通常為 1:1 到 1:2
- 要低 Spread

**實作：**
```python
# 以 10 pip SL、15 pip TP 做剝頭皮
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### 新聞交易（News Trading）
重大新聞出爐前喺價錢兩邊掛單。

**運作方式：**

1. 新聞前：喺上面放 Buy Stop + 喺下面放 Sell Stop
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

# 備註：MT5Sugar 冇 delete_order 方法
# 要取消掛單，請用 MT5Service 或 MT5Account 層級嘅方法
```

**警告：** 新聞期間嘅滑價可能觸發兩筆訂單。

---

### 數量限制
經紀商對倉位大細嘅限制。

**可以咁攞：**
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

範例會由 **`examples/0_common/settings.json`** 讀設定——由 `examples/0_common/demo_helpers.py` 入面嘅 `load_settings()` 載入嘅純 JSON。本專案冇 `.env` / 環境變數層。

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
- **選填：** `api_key` — 會退回 `MRPC_API_KEY` 環境變數，再退回 `"TRIAL"`。
- `host`、`port` 同 `test_volume` 保留做參考，但 `load_settings()` / `create_and_connect_mt5()` **唔會**讀。

`grpc_server` 係 MetaRPC 閘道位址；`mt_cluster` 係傳畀 `connect_by_server_name()` 嘅 MT5 伺服器名稱。

**用法：**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # 讀 settings.json
account = await create_and_connect_mt5(config)  # 砌 MT5Account，再 connect_by_server_name(server_name=config["mt_cluster"])
```

**警告：** `settings.json` 有真實憑證——唔好放入 git（加入 `.gitignore`）。

---

## 跨元件術語

### 批次操作
一次對多個倉位/訂單做動作。

**方法（MT5Sugar）：**
```python
# 平晒所有倉
count = await sugar.close_all_positions()          # 所有倉
count = await sugar.close_all_positions("EURUSD")  # 只依商品
```

**備註：** 要刪掛單，請用 MT5Service 或 MT5Account 層級嘅方法。

**適用場景：** 緊急出場、工作階段結束清理、策略重置。

---

### 📝 歷史查詢
擷取過去嘅訂單同倉位以供分析。

**方法（MT5Account）：**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# 攞訂單歷史
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# 攞倉位歷史
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**適用場景：** 績效分析、交易日誌、策略驗證。

---

### 教學專案

PyMT5 嘅範例同 helper 係教學素材同 API 示範，**唔係**生產環境嘅交易系統。

**即係話：**

- 研究程式碼同模式（得）
- 按你要改（得）
- 喺 demo 帳戶測試（得）
- 做你策略嘅範本（得）
- 唔好原封不動用真錢（唔得）
- 唔好期待 production 級風險管理（唔得）
- 唔好期待所有邊界情況都有完善 error 處理（唔得）

**記住：** 呢啲係教學範例，唔係打過實戰嘅 production 系統。

---

## Python 特有模式

### 例外處理
Python 處理 API error 嘅機制。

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
    print(f"已開倉: ticket {ticket}")
except RuntimeError as e:
    # 若 returned_code != 10009，MT5Sugar 會拋出 RuntimeError
    print(f"交易失敗: {e}")
except Exception as e:
    print(f"非預期錯誤: {e}")
```

---

### 型別提示
Python 可選嘅靜態型別，畀 IDE 更好支援。

**成個 PyMT5 程式碼都有型別提示：**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """攞帳戶餘額。"""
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
    """以市價開 BUY 倉。

    回傳:
        int: Ticket 號碼
    """
    pass
```

**優點：**

- IDE 自動完成
- 靜態型別檢查（mypy）
- 更好嘅文件
- 喺執行前捉到錯誤

---

### 🧱 Enums
Python 具名常數嘅列舉型別。

**PyMT5 用 enums 取代魔術數字：**
```python
# MT5Sugar enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# 取代魔術數字
order_type = OrderType.BUY  # 唔係 0
period = Period.TODAY       # 唔係 0

# 商品屬性
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # 唔係 1
)

# 帳戶屬性
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # 唔係 0
)
```

**文件：** [Enums 使用參考](ENUMS_USAGE_REFERENCE.md)

---

## 另請參閱

- **[MT5Account 主總覽](../MT5Account/MT5Account.Master.Overview.md)** - 完整嘅底層 API 參考
- **[MT5Service API 總覽](../MT5Service/MT5Service.Overview.md)** - 中層包裝器 API
- **[MT5Sugar API 參考](../MT5Sugar/MT5Sugar.Master.Overview.md)** - 高層 Sugar API
- **[gRPC 串流管理](GRPC_STREAM_MANAGEMENT.md)** - 串流訂閱指南
- **[回傳碼參考](RETURN_CODES_REFERENCE.md)** - 完整嘅回傳碼參考
- **[User Code 沙箱指南](USERCODE_SANDBOX_GUIDE.md)** - 點樣寫自訂程式碼
- **[你嘅第一個專案](Your_First_Project.md)** - 設定同快速入門
- **[Enums 使用參考](ENUMS_USAGE_REFERENCE.md)** - 所有可用嘅 enums
- **[Protobuf 檢視器指南](PROTOBUF_INSPECTOR_GUIDE.md)** - 探索 protobuf 型別

---

「安心交易、寫程式寫得乾淨，願你嘅非同步函式永遠優雅咁 await。」
