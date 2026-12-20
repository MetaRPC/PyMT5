# 取得完整價格資訊 (`get_price_info`)

> **Sugar 方法：** 以一次呼叫回傳完整的價格資料（BID、ASK、spread、時間戳記）。

**API 資訊：**

* **方法：** `sugar.get_price_info(symbol: Optional[str] = None)`
* **回傳：** 具有 bid、ask、spread、time、symbol 的 `PriceInfo` dataclass
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 商品名稱（未指定時使用預設值） |

---

## 回傳值

| 欄位 | 型別 | 說明 |
|-------|------|-------------|
| `symbol` | `str` | 商品名稱 |
| `bid` | `float` | 目前的 BID 價格（賣出價格） |
| `ask` | `float` | 目前的 ASK 價格（買進價格） |
| `spread` | `float` | 目前的 spread（ask - bid） |
| `time` | `datetime` | 價格時間戳記 |

---

## 🏛️ 要點

**它的作用：**

- 從 MT5 終端機擷取完整的 tick 資料
- 自動計算 spread
- 回傳結構化的 PriceInfo dataclass
- 未指定時使用預設商品

**關鍵行為：**

- 若未指定商品且未設定預設值，拋出 `ValueError`
- 回傳即時的市場資料
- Spread 為計算得出（非來自終端機的 spread 欄位）

---

## ⚡ 幕後原理

```
MT5Sugar.get_price_info()
    ↓ 呼叫
MT5Service.get_symbol_tick()
    ↓ 呼叫
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 驗證商品（使用預設值或拋出錯誤）
2. Service 透過 Account 層取得 tick
3. Account 向終端機送出 gRPC 請求
4. Sugar 將結果連同計算出的 spread 包裝進 PriceInfo dataclass

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## 使用時機

**在以下情況使用 `get_price_info()`：**

- 你需要帶時間戳記的完整價格快照
- 建構價格監控系統
- 需要記錄帶精確時間的價格資料
- 想要結構化資料而非多次個別呼叫

**不要在以下情況使用：**

- 你只需要 BID 或 ASK（使用 `get_bid()` 或 `get_ask()`）
- 你只需要 spread（使用 `get_spread()`）
- 需要串流更新（改用部位獲利串流）

---

## 🔗 範例

### 範例 1：基本的價格資訊

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 取得完整的價格資訊
    price = await sugar.get_price_info()

    print(f"商品：{price.symbol}")
    print(f"BID：{price.bid}")
    print(f"ASK：{price.ask}")
    print(f"Spread：{price.spread}")
    print(f"時間：{price.time}")

    await sugar.disconnect()

# 輸出：
# 商品：EURUSD
# BID：1.08432
# ASK：1.08445
# Spread：0.00013
# 時間：2026-02-03 14:23:15
```

### 範例 2：特定商品的價格

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 取得多個商品的價格
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread：{eurusd.spread:.5f}")
    print(f"GBPUSD spread：{gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### 範例 3：價格記錄系統

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 每 5 秒記錄一次價格
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## 常見陷阱

**陷阱 1：未設定預設商品**
```python
# 錯誤：未指定商品
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # 拋出 ValueError
```

**解法：** 務必指定商品或設定預設值
```python
# 選項 1：設定預設值
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# 選項 2：明確傳入
price = await sugar.get_price_info("EURUSD")
```

**陷阱 2：使用過時的價格資料**
```python
# 價格是快照，並非即時更新
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # 顯示 60 秒前的舊價格
```

**解法：** 使用前務必擷取最新資料
```python
# 需要時取得新快照
price = await sugar.get_price_info()
print(price.bid)  # 目前的價格
```

---

## 專家提示

**提示 1：結構化資料便於存取**

```python
price = await sugar.get_price_info()

# 乾淨地存取所有欄位
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**提示 2：用於價格驗證**

```python
price = await sugar.get_price_info()

# 檢查 spread 是否過寬
if price.spread > 0.0005:  # EURUSD 的 5 pips
    print(f"警告：偵測到過寬的 spread（{price.spread}）")
```

**提示 3：搭配商品資訊使用**

```python
# 取得價格並以帳戶貨幣計算
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# 搭配商品的 digits 使用價格以正確格式化
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 另請參閱

- [get_bid](get_bid.md) - 僅取得 BID 價格
- [get_ask](get_ask.md) - 僅取得 ASK 價格
- [get_spread](get_spread.md) - 僅取得 spread
- [wait_for_price](wait_for_price.md) - 以逾時等待價格更新
