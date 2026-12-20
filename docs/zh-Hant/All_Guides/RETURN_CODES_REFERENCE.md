# MT5 回傳碼（RetCodes）參考 - Python

## 🛡️ 什麼是 RetCode？

**RetCode**（Return Code，回傳碼）是 MT5 終端機在執行交易操作後回傳的狀態碼。此代碼表示成功，或失敗的原因。

RetCode **只會出現在交易方法中**，因為只有交易操作會經過經紀商，並可能因各種原因（保證金不足、無效價格、市場收盤等）而遭拒。

### 快速範例：正確的 RetCode 處理

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# 下單
result = await service.place_order(request)

# ✅ 永遠要明確檢查 returned_code
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ 交易成功！訂單 #{result.order}")
else:
    print(f"✗ 交易失敗: {get_retcode_message(result.returned_code)}")
    # 範例："Insufficient funds"（10019）或 "Market closed"（10018）
```

**關鍵重點：** 沒有例外 = API 正常運作，但要**檢查 RetCode** 才能知道**交易是否成功**。

---

## RetCode 來源

RetCode 是定義於官方 MetaQuotes 文件中的**標準 MQL5 代碼**：

**MQL5 文件**：[Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

這些代碼是：

- **在所有語言間統一**（C#、Python、Java、Node.js、Go、PHP）
- **與 MT5 終端機統一** - 直接從交易伺服器回傳
- **定義於 protobuf 中** - 在交易結果結構中以 `uint32` 欄位 `returned_code` 回傳
- **以 Python 常數提供** - 定義於 `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 RetCode 在 API 中用於何處？

RetCode 會在**所有**會修改部位或訂單的**交易操作**中回傳：

### 1. OrderSend（開啟訂單）

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# 使用 Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] 訂單已開啟: #{ticket}")
except ApiError as e:
    # 檢查這是否為帶有 RetCode 的交易 error
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"說明: {e.mql_error_trade_description()}")

# 使用 Service API（中層）
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] 訂單已開啟！Ticket: {result.order}")
else:
    print(f"[X] 訂單失敗: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify（修改 SL/TP）

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# 使用 Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP 修改成功")
except ApiError as e:
    print(f"[X] 修改失敗: {e.mql_error_trade_description()}")

# 使用 Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP 修改成功")
else:
    print(f"[X] 修改失敗: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose（平倉部位）

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# 使用 Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] 部位已平倉")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] 部位已經平倉")
    else:
        print(f"[X] 平倉失敗: {e}")

# 使用 Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] 部位已平倉")
```

---

## 👁️ 為什麼 RetCode 只出現在交易方法中？

**資訊性方法**（取得價格、商品、餘額）**不會回傳 RetCode**，因為：

- 它們不會經過經紀商
- 它們無法被「拒絕」——不是資料存在，就是出現 gRPC error
- 它們使用的是本地終端機的資料

**交易方法**會回傳 RetCode，因為：

- 請求會透過交易伺服器送往經紀商
- 經紀商會驗證：保證金、商品規則、交易時間、限制
- 經紀商可能因數十種原因拒絕請求
- 每種原因都有自己唯一的代碼

---

## 完整的 RetCode 清單

### 成功代碼

| 代碼 | Python 常數 | 說明 | 何時回傳 |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **請求已成功完成** | 市價單已開啟/平倉 |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **部分執行** | 只有部分 volume 被執行 |
| **10008** | `TRADE_RETCODE_PLACED` | **掛單已下達** | Limit/Stop 訂單已下達 |

### Requote 代碼（建議重試）

| 代碼 | Python 常數 | 說明 | 動作 |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **重新報價** | 價格已變動，重試請求 |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **價格已變動** | 類似重新報價，請重試 |

**輔助函式：**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # 以更新後的價格重試
    pass
```

### ⚠️ 請求驗證 error

| 代碼 | Python 常數 | 說明 | 常見原因 |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **無效請求** | 參數不正確 |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **無效 volume** | Volume < MinVolume 或 > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **無效價格** | 價格不符合商品規則 |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **無效停損/停利** | SL/TP 太接近價格（請檢查 StopLevel） |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **無效到期時間** | 到期時間不正確 |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **無效的訂單成交類型** | 不允許的成交類型 |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **無效的訂單類型** | 該商品禁止此訂單類型 |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **無效的平倉 volume** | 平倉 volume 超過部位 volume |

### 🚫 交易限制

| 代碼 | Python 常數 | 說明 | 原因 |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **交易已停用** | 該商品的交易已停用 |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **市場已收盤** | 非交易時間 |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **伺服器已停用自動交易** | 伺服器停用了自動交易 |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **用戶端已停用自動交易** | 終端機停用了自動交易 |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **僅限真實帳戶** | demo 上無法使用此動作 |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **僅允許做多部位** | 禁止做空部位 |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **僅允許做空部位** | 禁止做多部位 |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **僅允許平倉部位** | 禁止開啟新部位 |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **部位僅能依 FIFO 規則平倉** | 強制套用 FIFO 規則 |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **禁止反向部位** | 對沖已停用 |

### 💰 資源限制

| 代碼 | Python 常數 | 說明 | 解決方法 |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **資金不足** | 檢查可用保證金 |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **掛單數量上限** | 關閉部分掛單 |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volume 上限** | 減少部位 volume |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **部位數量上限** | 平倉部分部位 |

### 🔄 技術問題（可重試）

| 代碼 | Python 常數 | 說明 | 可重試 |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **處理 error** | 否 |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **請求逾時** | 是 |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **無報價** | 是 |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **速率限制** | 是（需延遲） |
| **10028** | `TRADE_RETCODE_LOCKED` | **請求已鎖定以待處理** | 是 |
| **10029** | `TRADE_RETCODE_FROZEN` | **訂單或部位已凍結** | 是 |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **無連線** | 是 |

**輔助函式：**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # 可安全地以指數退避重試
    await asyncio.sleep(2)
    # 重試操作...
```

### 狀態管理

| 代碼 | Python 常數 | 說明 | 意義 |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **訂單狀態已變更** | 訂單已被修改/平倉 |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **無變更** | 新參數 = 目前參數 |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **部位已平倉** | 部位不存在 |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **已存在平倉訂單** | 無法平倉超過部位 volume 的量 |

### ❌ 拒絕代碼

| 代碼 | Python 常數 | 說明 | 原因 |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **請求遭拒** | 經紀商拒絕 |
| **10007** | `TRADE_RETCODE_CANCEL` | **請求已取消** | 由交易者取消 |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **掛單啟用遭拒** | 啟用遭拒並取消 |

---

## 集中式 error 處理常式（`package/MetaRpcMT5/helpers/errors.py`）

**PyMT5 提供一個集中式的 error 處理模組**，可簡化使用 RetCode 的工作。

你可以使用 `package/MetaRpcMT5/helpers/errors.py` 中內建的輔助函式，而不必手動檢查回傳碼並撰寫自己的 error 訊息：

### 內容有哪些

此模組包含：

- **所有 RetCode 常數**（例如 `TRADE_RETCODE_DONE`、`TRADE_RETCODE_NO_MONEY`）

- 用於檢查回傳碼的**輔助函式**（`is_retcode_success`、`is_retcode_requote` 等）

- 針對所有 RetCode 的**人類可讀 error 訊息**

- 針對常見情境的**預建 error 處理邏輯**

### 為什麼要使用它？

✅ **沒有魔術數字** - 使用具名常數而非 `10009`、`10019`

✅ **自動 error 說明** - 為任何 RetCode 取得人類可讀的訊息

✅ **智慧分類** - 輕鬆辨識 requote、可重試 error 等

✅ **一致的 error 處理** - 在整個專案中使用相同的邏輯

### 何時要明確檢查 RetCode

**關鍵：** 在每次交易操作後，你**必須明確檢查** `returned_code`：

```python
# ❌ 錯誤 - 只捕捉例外是不夠的！
try:
    result = await service.place_order(request)
    print(f"訂單已下達: {result.order}")  # ← 這並不代表成功！
except ApiError as e:
    print(f"error: {e}")

# ✅ 正確 - 永遠檢查 returned_code
try:
    result = await service.place_order(request)

    # 必須明確檢查 RetCode
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ 訂單已下達: {result.order}")
    else:
        print(f"✗ 訂單失敗: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API error: {e}")
```

**為什麼？** 因為：

- 沒有例外代表 **API 呼叫成功**（連線正常、終端機有回應）

- 但這**並不**代表**交易成功**（經紀商可能已拒絕它）

- 你需要檢查 `returned_code` 才能知道**實際的交易結果**

---

## Python 輔助函式

`package/MetaRpcMT5/helpers/errors.py` 模組提供用於處理 RetCode 的輔助函式：

### is_retcode_success()

檢查 RetCode 是否表示交易執行成功。

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# 用法
if is_retcode_success(result.returned_code):
    print("交易成功！")

# 只有在 retcode == 10009（TRADE_RETCODE_DONE）時才回傳 True
```

### is_retcode_requote()

檢查 RetCode 是否表示價格變動（requote）- 可安全地立即重試。

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# 用法
if is_retcode_requote(result.returned_code):
    print("價格已變動，正在重試...")
    # 以更新後的價格重試

# 在 10004 或 10020 時回傳 True
```

### is_retcode_retryable()

檢查 RetCode 是否表示暫時性 error - 可安全地延遲後重試。

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# 用法
if is_retcode_retryable(result.returned_code):
    # 這些 error 是暫時性的，延遲後重試
    await asyncio.sleep(2)
    # 重試操作

# 在以下情況回傳 True：Timeout、NoConnection、Frozen、Locked、TooManyRequests、NoQuotes
```

### get_retcode_message()

為任何 RetCode 回傳人類可讀的說明。

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# 用法
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"error: {get_retcode_message(result.returned_code)}")

# 為任何 RetCode 回傳人類可讀的說明
```

### check_retcode()

印出帶有提示的格式化訊息，若成功則回傳 `True`。

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# 用法
result = await service.place_order(request)
if check_retcode(result.returned_code, "下單"):
    print(f"訂單 ticket: {result.order}")

# 印出格式化訊息以及常見 error 的實用提示
```

---

## 使用範例

### 範例 1：含 RetCode 檢查的基本下單

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # 建立 MT5Account 實例
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # 連線到 MT5 伺服器
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # 建立 service 與 sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # 下市價買單
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # 市價單
        )

        result = await service.place_order(request)

        # 檢查 RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] 訂單開啟成功！")
            print(f"   Ticket: #{result.order}")
            print(f"   Volume: {result.volume:.2f} lots")
            print(f"   價格: {result.price:.5f}")
        else:
            print(f"[X] 訂單失敗！")
            print(f"   RetCode: {result.returned_code}")
            print(f"   說明: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### 範例 2：處理常見 error（if/elif 陳述式）

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] 訂單 #{ticket} 已開啟")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] 資金不足！")
        print("   解決方法: 減少 volume 或增加保證金")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] 市場已收盤")
        print("   解決方法: 請在交易時間內嘗試")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP 太接近市場價格")
        print("   解決方法: 增加距離（請檢查 StopLevel）")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] 無效 volume")
        # 取得商品限制
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   最小: {symbol_info.volume_min:.2f}, "
              f"最大: {symbol_info.volume_max:.2f}, "
              f"步階: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] 價格已變動，正在重試...")
        await asyncio.sleep(0.1)
        # 重試訂單

    else:
        print(f"[X] error: {e.mql_error_trade_description()}")
```

### 範例 3：暫時性 error 的重試邏輯

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """以自動重試邏輯下單。"""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # 成功
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - 立即重試
            if is_retcode_requote(retcode):
                print(f"第 {attempt} 次嘗試遇到 Requote，正在重試...")
                await asyncio.sleep(0.1)
                continue

            # 可重試 error - 指數退避
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s、2s、3s
                print(f"第 {attempt} 次嘗試遇到暫時性 error，"
                      f"等待 {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # 永久性 error - 停止重試
            raise RuntimeError(
                f"永久性 error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # 其他 error（網路等）
            raise

    raise RuntimeError(f"嘗試 {max_retries} 次後仍失敗")

# 用法
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"訂單已下達: #{ticket}")
except Exception as e:
    print(f"下單失敗: {e}")
```

### 範例 4：使用 check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode 印出格式化訊息，成功時回傳 True
if check_retcode(result.returned_code, "下單"):
    print(f"訂單 ticket: {result.order}")

# 成功時的輸出：
#   [OK] 下單 成功（RetCode: 10009）

# 失敗時的輸出（例如市場收盤）：
#   [FAIL] 下單 失敗（RetCode: 10018）
#      市場已收盤
#      提示: 市場已收盤 - 請檢查交易時間
```

### 範例 5：含驗證的 SL/TP 修改

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP 更新成功")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] 新的 SL/TP 與目前相同 - 未採取任何動作")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] 部位已由 SL/TP 或手動平倉")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] 無效的 SL/TP 距離")
        # 取得商品的 stop level
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   最小距離: {symbol_info.spread} points")

    else:
        print(f"[X] 修改失敗: {get_retcode_message(retcode)}")
```

---

## 最佳實務

### 應該：

1. 在交易操作後**永遠檢查 returned_code**
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # 成功
       pass
   ```

2. **使用輔助函式**讓程式碼更乾淨
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **重試 requote**（10004、10020）
   ```python
   if is_retcode_requote(retcode):
       # 以更新後的價格重試
       pass
   ```

4. **交易前先檢查保證金**以避免 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("保證金不足！")
   ```

### ❌ 不應該：

1. **不要忽略 returned_code** - 只捕捉例外是不夠的！
   ```python
   # ❌ 錯誤 - 危險！這看起來像成功，但交易可能已經失敗！
   try:
       result = await service.place_order(request)
       print(f"訂單: {result.order}")  # ← 不！如果交易失敗，這可能是 0
       # 缺少 RetCode 檢查 = 無聲的失敗！
   except ApiError:
       pass

   # ✅ 正確 - 永遠檢查 returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # 現在我們「知道」交易成功了
           print(f"訂單: {result.order}")
       else:
           # 交易失敗 - 處理該 error
           print(f"失敗: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # 處理 API/連線 error
       print(f"API error: {e}")
   ```

2. **不要使用魔術數字** - 使用常數
   ```python
   # 錯誤：
   if retcode == 10009: ...

   # 正確：
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **不要重試永久性 error**（保證金不足、市場收盤）
   ```python
   # 使用 is_retcode_retryable() 檢查
   if is_retcode_retryable(retcode):
       # 可安全地重試
       pass
   ```

4. **不要假設沒有例外 = 成功**
   ```python
   # 需要同時檢查例外「與」RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"交易失敗: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # 處理 error
       pass
   ```

---

## ℹ️ 快速參考表

| 類別 | RetCodes | 動作 |
|----------|----------|--------|
| **成功** | 10008, 10009, 10010 | 正常繼續 |
| **Requote** | 10004, 10020 | 立即重試 |
| **暫時性** | 10012, 10021, 10024, 10028, 10029, 10031 | 延遲後重試 |
| **驗證** | 10013-10016, 10022, 10030, 10035, 10038 | 修正參數 |
| **限制** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | 檢查交易條件 |
| **上限** | 10019, 10033, 10034, 10040 | 減少 volume/部位 |
| **狀態** | 10023, 10025, 10036, 10039 | 檢查目前狀態 |
| **拒絕** | 10006, 10007, 10041 | 檢查請求 |
| **技術性** | 10011 | 聯絡支援 |

---

## 常數參考

所有 RetCode 常數都定義於 `package/MetaRpcMT5/helpers/errors.py`：

```python
# 成功代碼
TRADE_RETCODE_SUCCESS = 0           # 成功（通用，很少使用 - 建議用 DONE）
TRADE_RETCODE_DONE = 10009          # 請求已成功完成
TRADE_RETCODE_DONE_PARTIAL = 10010  # 只有部分請求完成
TRADE_RETCODE_PLACED = 10008        # 訂單已下達（掛單已啟用）

# Requote 代碼
TRADE_RETCODE_REQUOTE = 10004       # 重新報價（價格變動，需要重試）
TRADE_RETCODE_PRICE_CHANGED = 10020 # 價格已變動（同重新報價）

# 請求拒絕代碼
TRADE_RETCODE_REJECT = 10006        # 請求遭伺服器拒絕
TRADE_RETCODE_CANCEL = 10007        # 請求遭交易者取消
TRADE_RETCODE_INVALID_REQUEST = 10013       # 無效請求
TRADE_RETCODE_INVALID_VOLUME = 10014        # 請求中的 volume 無效
TRADE_RETCODE_INVALID_PRICE = 10015         # 請求中的價格無效
TRADE_RETCODE_INVALID_STOPS = 10016         # 無效停損/停利（SL/TP 太接近價格）
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # 無效的訂單到期日期
TRADE_RETCODE_INVALID_FILL = 10030          # 無效的訂單成交類型
TRADE_RETCODE_INVALID_ORDER = 10035         # 不正確或遭禁止的訂單類型
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # 無效的平倉 volume

# 向後相容別名
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# 交易限制代碼
TRADE_RETCODE_TRADE_DISABLED = 10017    # 交易已停用
TRADE_RETCODE_MARKET_CLOSED = 10018     # 市場已收盤
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # 伺服器已停用自動交易
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # 用戶端終端機已停用自動交易
TRADE_RETCODE_ONLY_REAL = 10032         # 僅允許真實帳戶進行此操作
TRADE_RETCODE_LONG_ONLY = 10042         # 僅允許做多部位
TRADE_RETCODE_SHORT_ONLY = 10043        # 僅允許做空部位
TRADE_RETCODE_CLOSE_ONLY = 10044        # 僅允許平倉操作
TRADE_RETCODE_FIFO_CLOSE = 10045        # 部位僅能依 FIFO 規則平倉
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # 禁止反向部位（對沖已停用）

# 資源限制代碼
TRADE_RETCODE_NO_MONEY = 10019          # 資金不足（保證金不足）
TRADE_RETCODE_LIMIT_ORDERS = 10033      # 掛單數量已達上限
TRADE_RETCODE_LIMIT_VOLUME = 10034      # 訂單與部位的 volume 已達上限
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # 開倉部位數量已達上限

# 技術問題代碼
TRADE_RETCODE_ERROR = 10011             # 請求處理 error
TRADE_RETCODE_TIMEOUT = 10012           # 請求因逾時而取消
TRADE_RETCODE_NO_QUOTES = 10021         # 沒有報價可處理此請求
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # 請求過於頻繁
TRADE_RETCODE_LOCKED = 10028            # 請求已鎖定以待處理
TRADE_RETCODE_FROZEN = 10029            # 訂單或部位已凍結
TRADE_RETCODE_NO_CONNECTION = 10031     # 與交易伺服器無連線

# 向後相容別名
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# 狀態管理代碼
TRADE_RETCODE_ORDER_CHANGED = 10023     # 訂單狀態在請求期間變更
TRADE_RETCODE_NO_CHANGES = 10025        # 請求中無變更
TRADE_RETCODE_POSITION_CLOSED = 10036   # 指定 ID 的部位已平倉
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # 該部位已存在平倉訂單
TRADE_RETCODE_REJECT_CANCEL = 10041     # 掛單啟用遭拒並取消
```


## 未知的交易結果（傳輸失敗）

一個交易呼叫——`order_send`、`order_modify`、`order_close`——可能在**傳輸**層級失敗（gRPC `UNAVAILABLE`、`DEADLINE_EXCEEDED`、`UNKNOWN` 或 `INTERNAL`），而且是**在請求可能已經抵達終端機之後**。重新送出它可能會造成**重複**交易，因此 SDK **不會**自動重試它——而是改為拋出 `TradeOutcomeUnknownError`。非交易（唯讀）呼叫仍會透明地重試/重連。

`TradeOutcomeUnknownError` 同時是一個 `ApiError`（其 `error_code` 為 `"TRADE_OUTCOME_UNKNOWN"`）與一個 `grpc.aio.AioRpcError`（其 `code()` / `details()` 攜帶原始的傳輸狀態），因此 `except ApiError` 與 `except grpc.RpcError` 都能捕捉到它。其 `operation` 屬性會指出失敗的呼叫。

**不要盲目重新送出。** 訂單可能已執行，也可能沒有。請先對照實際狀態進行核對（`order_history`、`opened_orders`），只有在你確認交易未成立時才重新送出。

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # 傳輸在請求可能已抵達終端機「之後」失敗 - 不要重新送出。
    # 任何重試前，先以 order_history / opened_orders 核對。
    print(f"{e.operation} 的結果未知: {e.code()} {e.details()}")
```
