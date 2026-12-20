# MT5 回傳碼（RetCodes）參考 - Python

## 🛡️ RetCode 係咩？

**RetCode**（Return Code，回傳碼）係 MT5 終端機執行交易操作之後返畀你嘅狀態碼。個碼話你知成功定係失敗，失敗嘅話又係咩原因。

RetCode **只會喺交易方法度出現**，因為只有交易操作會經經紀商，亦可能因為各種原因（保證金唔夠、價格無效、市場收咗盤等）被拒。

### 快速範例：正確處理 RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# 落單
result = await service.place_order(request)

# ✅ 一定要明確檢查 returned_code
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ 交易成功！訂單 #{result.order}")
else:
    print(f"✗ 交易失敗: {get_retcode_message(result.returned_code)}")
    # 例如："Insufficient funds"（10019）或 "Market closed"（10018）
```

**重點：** 冇拋例外 = API 運作正常，但要**查 RetCode** 先至知**交易有冇真正成功**。

---

## RetCode 來源

RetCode 係官方 MetaQuotes 文件入面定義嘅**標準 MQL5 代碼**：

**MQL5 文件**：[Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

呢啲代碼：

- **所有語言都一樣**（C#、Python、Java、Node.js、Go、PHP）
- **同 MT5 終端機一致** — 直接由交易伺服器返嚟
- **定義喺 protobuf 入面** — 喺交易結果結構以 `uint32` 欄位 `returned_code` 返出
- **有 Python 常數** — 定義喺 `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 API 邊度會用到 RetCode？

所有**會改倉位或訂單**嘅**交易操作**都會返 RetCode：

### 1. OrderSend（開倉／落單）

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# 用 Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] 訂單已開: #{ticket}")
except ApiError as e:
    # 睇下係咪帶 RetCode 嘅交易錯誤
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"說明: {e.mql_error_trade_description()}")

# 用 Service API（中層）
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] 訂單已開！Ticket: {result.order}")
else:
    print(f"[X] 落單失敗: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify（改 SL/TP）

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# 用 Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP 改好咗")
except ApiError as e:
    print(f"[X] 修改失敗: {e.mql_error_trade_description()}")

# 用 Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP 改好咗")
else:
    print(f"[X] 修改失敗: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose（平倉）

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# 用 Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] 已平倉")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] 倉位其實平咗喇")
    else:
        print(f"[X] 平倉失敗: {e}")

# 用 Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] 已平倉")
```

---

## 👁️ 點解 RetCode 只喺交易方法度有？

**查資料嘅方法**（攞價、symbol、餘額等）**唔會返 RetCode**，因為：

- 佢哋唔經經紀商
- 唔會被「拒絕」— 要麼有數據，要麼係 gRPC 錯誤
- 用嘅係本地終端機數據

**交易方法**會返 RetCode，因為：

- 請求經交易伺服器送去經紀商
- 經紀商會驗：保證金、symbol 規則、交易時間、限制等
- 經紀商可以因幾十種原因拒絕請求
- 每種原因都有獨一嘅代碼

---

## 完整 RetCode 清單

### 成功代碼

| 代碼 | Python 常數 | 說明 | 幾時返 |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **請求已成功完成** | 市價單開倉／平倉 |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **部分成交** | 只成交咗部分 volume |
| **10008** | `TRADE_RETCODE_PLACED` | **掛單已下** | Limit/Stop 掛單已落 |

### Requote 代碼（建議重試）

| 代碼 | Python 常數 | 說明 | 做法 |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **重新報價** | 價變咗，請重送請求 |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **價格已變** | 似 requote，請重試 |

**輔助函式：**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # 用更新後嘅價重試
    pass
```

### ⚠️ 請求驗證錯誤

| 代碼 | Python 常數 | 說明 | 常見原因 |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **無效請求** | 參數唔啱 |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **無效 volume** | Volume < MinVolume 或 > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **無效價格** | 價格唔符 symbol 規則 |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **無效停損／停利** | SL/TP 太近價（查 StopLevel） |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **無效到期時間** | 到期時間唔啱 |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **無效成交類型** | 唔允許嘅 fill 類型 |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **無效訂單類型** | 該 symbol 唔准呢種訂單 |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **無效平倉 volume** | 平倉 volume 大過倉位 volume |

### 🚫 交易限制

| 代碼 | Python 常數 | 說明 | 原因 |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **交易已停用** | 該 symbol 唔俾交易 |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **市場已收盤** | 唔係交易時間 |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **伺服器停用自動交易** | 伺服器關咗自動交易 |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **客戶端停用自動交易** | 終端機關咗自動交易 |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **只限真倉** | demo 做唔到呢個動作 |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **只准做多** | 唔准做空倉 |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **只准做空** | 唔准做多倉 |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **只准平倉** | 唔准開新倉 |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **平倉只可跟 FIFO** | 強制 FIFO 規則 |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **禁止對沖倉** | 對沖已關 |

### 💰 資源上限

| 代碼 | Python 常數 | 說明 | 點處理 |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **資金不足** | 查可用保證金 |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **掛單數量到頂** | 撤走部分掛單 |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volume 到頂** | 減少倉位 volume |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **倉位數量到頂** | 平走部分倉 |

### 🔄 技術問題（可重試）

| 代碼 | Python 常數 | 說明 | 可重試 |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **處理錯誤** | 否 |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **請求逾時** | 是 |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **冇報價** | 是 |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **請求太密** | 是（要等一陣） |
| **10028** | `TRADE_RETCODE_LOCKED` | **請求鎖住處理緊** | 是 |
| **10029** | `TRADE_RETCODE_FROZEN` | **訂單或倉位凍結** | 是 |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **冇連線** | 是 |

**輔助函式：**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # 可以安全咁用指數退避重試
    await asyncio.sleep(2)
    # 重試操作...
```

### 狀態管理

| 代碼 | Python 常數 | 說明 | 意思 |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **訂單狀態變咗** | 訂單已改／已平 |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **冇變更** | 新參數 = 而家參數 |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **倉位已平** | 倉位唔存在 |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **已有平倉單** | 平倉量唔可以大過倉位 volume |

### ❌ 拒絕代碼

| 代碼 | Python 常數 | 說明 | 原因 |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **請求被拒** | 經紀商拒絕 |
| **10007** | `TRADE_RETCODE_CANCEL` | **請求已取消** | 交易者取消 |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **掛單觸發被拒** | 觸發被拒並取消 |

---

## 集中式錯誤處理（`package/MetaRpcMT5/helpers/errors.py`）

**PyMT5 有集中式錯誤處理模組**，用 RetCode 會簡單好多。

你唔使自己逐個查回傳碼、寫 error 訊息，可以直接用 `package/MetaRpcMT5/helpers/errors.py` 入面嘅輔助函式：

### 入面有咩

呢個模組包含：

- **所有 RetCode 常數**（例如 `TRADE_RETCODE_DONE`、`TRADE_RETCODE_NO_MONEY`）

- **檢查回傳碼嘅輔助函式**（`is_retcode_success`、`is_retcode_requote` 等）

- **每個 RetCode 嘅易讀說明**

- **常見情況嘅現成處理邏輯**

### 點解要用？

✅ **唔使魔術數字** — 用命名常數，唔好用 `10009`、`10019`

✅ **自動錯誤說明** — 任何 RetCode 都有易讀訊息

✅ **智慧分類** — 容易分辨 requote、可重試錯誤等

✅ **處理一致** — 成個專案用同一套邏輯

### 幾時要明確查 RetCode

**重要：** 每次交易操作之後，你**一定要明確檢查** `returned_code`：

```python
# ❌ 錯 — 只 catch 例外唔夠！
try:
    result = await service.place_order(request)
    print(f"訂單已落: {result.order}")  # ← 唔代表成功！
except ApiError as e:
    print(f"錯誤: {e}")

# ✅ 啱 — 永遠查 returned_code
try:
    result = await service.place_order(request)

    # 一定要明確查 RetCode
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ 訂單已落: {result.order}")
    else:
        print(f"✗ 落單失敗: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API 錯誤: {e}")
```

**點解？** 因為：

- 冇例外 = **API 呼叫成功**（連線 OK、終端機有回應）

- 但**唔代表交易成功**（經紀商可能已拒絕）

- 要查 `returned_code` 先知**實際交易結果**

---

## Python 輔助函式

`package/MetaRpcMT5/helpers/errors.py` 模組提供處理 RetCode 嘅輔助函式：

### is_retcode_success()

檢查 RetCode 係咪代表交易執行成功。

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# 用法
if is_retcode_success(result.returned_code):
    print("交易成功！")

# 只有 retcode == 10009（TRADE_RETCODE_DONE）先至返 True
```

### is_retcode_requote()

檢查 RetCode 係咪價格變動（requote）— 可以即刻安全重試。

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# 用法
if is_retcode_requote(result.returned_code):
    print("價變咗，重試緊...")
    # 用更新後嘅價重試

# 10004 或 10020 會返 True
```

### is_retcode_retryable()

檢查 RetCode 係咪暫時性錯誤 — 等一陣再試就安全。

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
    # 呢啲係暫時錯誤，等一陣再試
    await asyncio.sleep(2)
    # 重試操作

# 以下會返 True：Timeout、NoConnection、Frozen、Locked、TooManyRequests、NoQuotes
```

### get_retcode_message()

為任何 RetCode 返易讀說明。

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# 用法
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"錯誤: {get_retcode_message(result.returned_code)}")

# 任何 RetCode 都有易讀說明
```

### check_retcode()

印出格式化訊息同提示；成功就返 `True`。

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# 用法
result = await service.place_order(request)
if check_retcode(result.returned_code, "落單"):
    print(f"訂單 ticket: {result.order}")

# 會印格式化訊息同常見錯誤嘅實用提示
```

---

## 使用範例

### 範例 1：落單兼查 RetCode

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
    # 建立 MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # 連去 MT5 伺服器
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # 建立 service 同 sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # 落市價買單
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # 市價單
        )

        result = await service.place_order(request)

        # 查 RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] 開倉成功！")
            print(f"   Ticket: #{result.order}")
            print(f"   Volume: {result.volume:.2f} lots")
            print(f"   價格: {result.price:.5f}")
        else:
            print(f"[X] 落單失敗！")
            print(f"   RetCode: {result.returned_code}")
            print(f"   說明: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### 範例 2：處理常見錯誤（if/elif）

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
    print(f"[OK] 訂單 #{ticket} 已開")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] 資金唔夠！")
        print("   做法: 減 volume 或者加保證金")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] 市場收咗盤")
        print("   做法: 喺交易時間再試")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP 太近市價")
        print("   做法: 拉遠距離（查 StopLevel）")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] volume 無效")
        # 攞 symbol 限制
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   最小: {symbol_info.volume_min:.2f}, "
              f"最大: {symbol_info.volume_max:.2f}, "
              f"步階: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] 價變咗，重試緊...")
        await asyncio.sleep(0.1)
        # 再落單

    else:
        print(f"[X] 錯誤: {e.mql_error_trade_description()}")
```

### 範例 3：暫時錯誤嘅重試邏輯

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
    """自動重試邏輯落單。"""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # 成功
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote — 即刻重試
            if is_retcode_requote(retcode):
                print(f"第 {attempt} 次 requote，重試緊...")
                await asyncio.sleep(0.1)
                continue

            # 可重試錯誤 — 指數退避
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s、2s、3s
                print(f"第 {attempt} 次暫時錯誤，"
                      f"等 {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # 永久性錯誤 — 唔再試
            raise RuntimeError(
                f"永久性錯誤: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # 其他錯誤（網路等）
            raise

    raise RuntimeError(f"試咗 {max_retries} 次都失敗")

# 用法
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"訂單已落: #{ticket}")
except Exception as e:
    print(f"落單失敗: {e}")
```

### 範例 4：用 check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode 會印格式化訊息，成功返 True
if check_retcode(result.returned_code, "落單"):
    print(f"訂單 ticket: {result.order}")

# 成功時輸出：
#   [OK] 落單成功（RetCode: 10009）

# 失敗時輸出（例如收盤）：
#   [FAIL] 落單失敗（RetCode: 10018）
#      市場已收盤
#      提示: 市場已收盤 — 查交易時間
```

### 範例 5：改 SL/TP 兼驗證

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
    print("[OK] SL/TP 更新好咗")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] 新 SL/TP 同而家一樣 — 冇做嘢")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] 倉位已由 SL/TP 或人手平咗")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] SL/TP 距離無效")
        # 攞 symbol stop level
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   最細距離: {symbol_info.spread} points")

    else:
        print(f"[X] 修改失敗: {get_retcode_message(retcode)}")
```

---

## 最佳實務

### 應該：

1. **交易操作之後永遠查 returned_code**
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # 成功
       pass
   ```

2. **用輔助函式**，程式清爽啲
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **requote 要重試**（10004、10020）
   ```python
   if is_retcode_requote(retcode):
       # 用更新後嘅價重試
       pass
   ```

4. **交易前先查保證金**，避免 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("保證金唔夠！")
   ```

### ❌ 唔應該：

1. **唔好忽視 returned_code** — 只 catch 例外唔夠！
   ```python
   # ❌ 錯 — 好危險！睇落似成功，交易可能已經失敗！
   try:
       result = await service.place_order(request)
       print(f"訂單: {result.order}")  # ← 唔得！失敗時可能係 0
       # 冇查 RetCode = 靜靜雞失敗！
   except ApiError:
       pass

   # ✅ 啱 — 永遠查 returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # 而家肯定交易成功
           print(f"訂單: {result.order}")
       else:
           # 交易失敗 — 處理錯誤
           print(f"失敗: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # 處理 API／連線錯誤
       print(f"API 錯誤: {e}")
   ```

2. **唔好用魔術數字** — 用常數
   ```python
   # 錯：
   if retcode == 10009: ...

   # 啱：
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **唔好重試永久性錯誤**（保證金唔夠、收盤等）
   ```python
   # 用 is_retcode_retryable() 查
   if is_retcode_retryable(retcode):
       # 可以安全重試
       pass
   ```

4. **唔好以為冇例外就等於成功**
   ```python
   # 例外同 RetCode 都要查
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"交易失敗: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # 處理錯誤
       pass
   ```

---

## ℹ️ 快速參考表

| 類別 | RetCodes | 做法 |
|----------|----------|--------|
| **成功** | 10008, 10009, 10010 | 照做落去 |
| **Requote** | 10004, 10020 | 即刻重試 |
| **暫時性** | 10012, 10021, 10024, 10028, 10029, 10031 | 等一陣再試 |
| **驗證** | 10013-10016, 10022, 10030, 10035, 10038 | 改參數 |
| **限制** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | 查交易條件 |
| **上限** | 10019, 10033, 10034, 10040 | 減 volume／倉位 |
| **狀態** | 10023, 10025, 10036, 10039 | 查而家狀態 |
| **拒絕** | 10006, 10007, 10041 | 查請求 |
| **技術** | 10011 | 搵支援 |

---

## 常數參考

所有 RetCode 常數定義喺 `package/MetaRpcMT5/helpers/errors.py`：

```python
# 成功代碼
TRADE_RETCODE_SUCCESS = 0           # 成功（通用，好少用 — 建議用 DONE）
TRADE_RETCODE_DONE = 10009          # 請求已成功完成
TRADE_RETCODE_DONE_PARTIAL = 10010  # 只完成咗部分請求
TRADE_RETCODE_PLACED = 10008        # 訂單已下（掛單已觸發）

# Requote 代碼
TRADE_RETCODE_REQUOTE = 10004       # 重新報價（價變咗，要重試）
TRADE_RETCODE_PRICE_CHANGED = 10020 # 價格變咗（同 requote 一樣）

# 請求拒絕代碼
TRADE_RETCODE_REJECT = 10006        # 伺服器拒絕請求
TRADE_RETCODE_CANCEL = 10007        # 交易者取消請求
TRADE_RETCODE_INVALID_REQUEST = 10013       # 無效請求
TRADE_RETCODE_INVALID_VOLUME = 10014        # 請求入面 volume 無效
TRADE_RETCODE_INVALID_PRICE = 10015         # 請求入面價格無效
TRADE_RETCODE_INVALID_STOPS = 10016         # 無效停損停利（SL/TP 太近價）
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # 無效訂單到期日
TRADE_RETCODE_INVALID_FILL = 10030          # 無效成交類型
TRADE_RETCODE_INVALID_ORDER = 10035         # 訂單類型錯或唔准
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # 無效平倉 volume

# 向後相容別名
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# 交易限制代碼
TRADE_RETCODE_TRADE_DISABLED = 10017    # 交易已停用
TRADE_RETCODE_MARKET_CLOSED = 10018     # 市場已收盤
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # 伺服器停用自動交易
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # 客戶端終端機停用自動交易
TRADE_RETCODE_ONLY_REAL = 10032         # 只限真倉帳戶
TRADE_RETCODE_LONG_ONLY = 10042         # 只准做多倉
TRADE_RETCODE_SHORT_ONLY = 10043        # 只准做空倉
TRADE_RETCODE_CLOSE_ONLY = 10044        # 只准平倉操作
TRADE_RETCODE_FIFO_CLOSE = 10045        # 平倉只可跟 FIFO 規則
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # 禁止對沖倉（對沖已關）

# 資源上限代碼
TRADE_RETCODE_NO_MONEY = 10019          # 資金唔夠（保證金不足）
TRADE_RETCODE_LIMIT_ORDERS = 10033      # 掛單數量到頂
TRADE_RETCODE_LIMIT_VOLUME = 10034      # 訂單同倉位 volume 到頂
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # 持倉數量到頂

# 技術問題代碼
TRADE_RETCODE_ERROR = 10011             # 請求處理錯誤
TRADE_RETCODE_TIMEOUT = 10012           # 請求因逾時取消
TRADE_RETCODE_NO_QUOTES = 10021         # 冇報價處理請求
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # 請求太頻密
TRADE_RETCODE_LOCKED = 10028            # 請求鎖住處理緊
TRADE_RETCODE_FROZEN = 10029            # 訂單或倉位凍結
TRADE_RETCODE_NO_CONNECTION = 10031     # 同交易伺服器冇連線

# 向後相容別名
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# 狀態管理代碼
TRADE_RETCODE_ORDER_CHANGED = 10023     # 請求期間訂單狀態變咗
TRADE_RETCODE_NO_CHANGES = 10025        # 請求冇變更
TRADE_RETCODE_POSITION_CLOSED = 10036   # 指定 ID 嘅倉位已平
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # 該倉已有平倉單
TRADE_RETCODE_REJECT_CANCEL = 10041     # 掛單觸發被拒並取消
```


## 未知嘅交易結果（傳輸失敗）

交易呼叫 — `order_send`、`order_modify`、`order_close` — 可能喺**傳輸**層失敗（gRPC `UNAVAILABLE`、`DEADLINE_EXCEEDED`、`UNKNOWN` 或 `INTERNAL`），而且**可能喺請求已經到達終端機之後**先至出事。再送一次可能變成**重複**交易，所以 SDK **唔會**自動重試 — 而係拋 `TradeOutcomeUnknownError`。非交易（唯讀）呼叫仍然會透明咁重試／重連。

`TradeOutcomeUnknownError` 同時係 `ApiError`（`error_code` 係 `"TRADE_OUTCOME_UNKNOWN"`）同 `grpc.aio.AioRpcError`（`code()`／`details()` 帶原本傳輸狀態），所以 `except ApiError` 同 `except grpc.RpcError` 都 catch 到。`operation` 屬性會話你知邊個呼叫失敗。

**唔好盲再送。** 單可能已經成交，亦可能未成交。請先用 `order_history`、`opened_orders` 核對實際狀態，確定交易未成立先至再送。

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # 傳輸可能喺請求已到終端機之後先敗 — 唔好再送。
    # 重試前先用 order_history / opened_orders 核對。
    print(f"{e.operation} 結果未知: {e.code()} {e.details()}")
```