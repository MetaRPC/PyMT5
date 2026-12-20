# 等待價格更新 (`wait_for_price`)

> **Sugar 方法：** 以可設定的逾時等待有效的價格更新。

**API 資訊：**

* **方法：** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **回傳：** 收到價格時回傳 `PriceInfo` dataclass
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 商品名稱（未指定時使用預設值） |
| `timeout` | `float` | 否 | `5.0` | 最長等待時間（秒） |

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

- 嘗試在逾時期間內擷取價格
- 使用 asyncio.timeout 進行限時操作
- 若在時限內未收到價格，拋出 TimeoutError
- 成功時回傳 PriceInfo

**關鍵行為：**

- 若未指定商品且未設定預設值，拋出 `ValueError`
- 若在收到價格前逾時，拋出 `TimeoutError`
- 預設逾時為 5 秒
- 內部呼叫 `get_price_info()`

---

## ⚡ 幕後原理

```
MT5Sugar.wait_for_price()
    ↓ 以逾時包裝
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

1. Sugar 以 asyncio.timeout context 包裝 get_price_info()
2. 若在逾時內收到價格，回傳 PriceInfo
3. 若逾時到期，連同描述性訊息拋出 TimeoutError
4. 逾時機制可避免無限期地卡住

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- 內部呼叫 get_price_info：`src/pymt5/mt5_sugar.py:530`

---

## 使用時機

**在以下情況使用 `wait_for_price()`：**

- 啟動時需要確保市場連線
- 驗證商品是否有即時報價
- 需要帶逾時保證的價格
- 建構穩健的啟動程序

**不要在以下情況使用：**

- 你已知市場開盤（使用 `get_price_info()`）
- 需要串流更新（使用部位獲利串流）
- 逾時並不重要時（使用 `get_price_info()`）

---

## 🔗 範例

### 範例 1：安全的連線啟動

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # 最多等待 10 秒以取得有效價格
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"連線已驗證！BID：{price.bid}")

    except TimeoutError as e:
        print(f"無法取得價格：{e}")
        await sugar.disconnect()
        return

    # 繼續進行交易邏輯
    await sugar.disconnect()
```

### 範例 2：多商品驗證

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}：正常 (BID：{price.bid})")

        except TimeoutError:
            print(f"{symbol}：無可用報價")

    await sugar.disconnect()
```

### 範例 3：以指數退避重試

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"第 {attempt + 1} 次嘗試成功")
            print(f"BID：{price.bid}、ASK：{price.ask}")
            break

        except TimeoutError:
            print(f"第 {attempt + 1} 次嘗試失敗，重試中...")
            timeout *= 2  # 指數退避

            if attempt == max_attempts - 1:
                print("所有嘗試皆失敗")

    await sugar.disconnect()
```

---

## 常見陷阱

**陷阱 1：逾時太短**
```python
# 錯誤：對慢速連線而言逾時太短
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # 即使連線有效也會失敗
    pass
```

**解法：** 使用合理的逾時（5-10 秒）
```python
# 給予網路與終端機足夠的時間
price = await sugar.wait_for_price(timeout=10.0)
```

**陷阱 2：在市場休市時使用**
```python
# 市場休市，必定逾時
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # 週末/假日時屬預期內
    pass
```

**解法：** 先檢查市場時段，或妥善處理逾時
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("市場可能已休市或商品無法使用")
```

**陷阱 3：未處理 TimeoutError**
```python
# 錯誤：未處理的例外會使程式當機
price = await sugar.wait_for_price(timeout=3.0)  # 可能拋出例外！
```

**解法：** 務必以 try-except 包裝
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # 妥善處理逾時
    logger.error(f"價格逾時：{e}")
```

---

## 專家提示

**提示 1：連線後驗證連線**
```python
await sugar.quick_connect("YourBroker-Demo")

# 確保連線完全可運作
try:
    await sugar.wait_for_price(timeout=10.0)
    print("連線就緒")
except TimeoutError:
    print("連線已建立但無市場資料")
```

**提示 2：用於偵測市場時段**
```python
# 快速檢查市場是否可用
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"市場{'開盤' if market_open else '休市'}")
```

**提示 3：搭配商品選取使用**
```python
# 確保商品已選取且有報價
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# 等待價格以確認選取成功
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} 已選取並接收報價")
except TimeoutError:
    print(f"{symbol} 選取失敗或無報價")
```

---

## 📚 另請參閱

- [get_price_info](get_price_info.md) - 取得價格（不帶逾時）
- [get_bid](get_bid.md) - 僅取得 BID 價格
- [get_ask](get_ask.md) - 僅取得 ASK 價格
- [get_spread](get_spread.md) - 僅取得 spread
