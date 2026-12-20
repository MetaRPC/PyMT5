# 檢查商品是否已同步

> **請求:** 檢查商品資料是否已與伺服器同步。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_is_synchronized(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolIsSynchronized`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 檢查商品的市場資料目前是否已與經紀商的伺服器同步。
* **為何需要它。** 在查詢價格或下單前,確保商品擁有有效且最新的資料。
* **何時使用。** 在選擇商品後、讀取 tick 資料前,或在驗證商品可用性時使用。

---

## 🎯 用途

用它來確認商品資料的可用性:

* 交易前檢查商品同步狀態
* 呼叫 `symbol_select()` 後驗證商品資料
* 確保 tick 資料為最新且有效
* 診斷缺失或過時的市場資料
* 為商品選擇實作重試邏輯
* 操作前確認商品連線

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_is_synchronized - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## 方法簽章

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**請求訊息:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**回覆訊息:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 輸入

| 參數          | 類型                    | 說明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str`(必填)        | 要檢查的商品名稱                                    |
| `deadline`    | `datetime`(選用)   | gRPC 呼叫的 deadline(UTC datetime)               |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event                    |

---

## ⬆️ 輸出

| 欄位           | 類型   | Python 類型 | 說明                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | 若商品資料已同步則為 True        |

**回傳值:** 此方法回傳帶有 `synchronized` 布林欄位的 `SymbolIsSynchronizedData` 物件。

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **存取該值:** 回傳的物件有一個 `.synchronized` 欄位(而非 `.is_synchronized`)。
* **商品選擇:** 若 `synchronized` 為 `False`,請呼叫 `symbol_select(symbol, True)` 將商品加入 Market Watch。
* **同步延遲:** 選擇商品後,同步可能需要 1-2 秒。
* **重試邏輯:** 等待同步時,請實作帶有延遲的輪詢。
* **Tick 資料相依性:** 若尚未同步,`symbol_info_tick()` 可能回傳零值或過時的值。
* **非錯誤:** 回傳 `False` 是正常狀態,並非錯誤狀況。

---

## 🔗 使用範例

### 1) 檢查商品是否已同步

```python

# 檢查同步狀態
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("商品已同步")
else:
    print("商品尚未同步")
```

### 2) 取得 tick 前確保商品已同步

```python

async def get_synchronized_tick(account, symbol: str):
    """僅在商品已同步時取得 tick 資料"""

    # 檢查同步狀態
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"商品 {symbol} 尚未同步,正在選擇...")

        # 選擇商品
        await account.symbol_select(symbol, True)

        # 稍候片刻以供同步
        import asyncio
        await asyncio.sleep(1)

        # 重新檢查
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"無法同步 {symbol}")

    # 現在可安全取得 tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# 用法
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) 等待同步並設定逾時

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """等待商品同步並設定逾時"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # 檢查目前狀態
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} 已同步")
            return True

        # 檢查逾時
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"等待 {symbol} 同步逾時")
            return False

        # 下次檢查前等待
        await asyncio.sleep(check_interval)

# 用法
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("已可交易")
else:
    print("商品不可用")
```

### 4) 批次檢查多個商品

```python

async def check_symbols_sync(account, symbols: list[str]):
    """檢查多個商品的同步狀態"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"檢查 {symbol} 時發生錯誤: {e}")
            results[symbol] = False

    # 顯示結果
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "已同步" if is_synced else "未同步"
        print(f"{symbol:<10} {status:<15}")

    return results

# 用法
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) 選擇並等待同步

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """選擇商品並等待同步"""

    # 先檢查是否已同步
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} 已同步")
        return True

    # 選擇商品
    print(f"正在選擇 {symbol}...")
    await account.symbol_select(symbol, True)

    # 以指數退避進行重試
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} 在第 {attempt + 1} 次嘗試後已同步")
            return True

        print(f"第 {attempt + 1}/{max_retries} 次嘗試: 仍在等待...")

    print(f"{max_retries} 次嘗試後仍無法同步 {symbol}")
    return False

# 用法
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) 以 timeout 參數檢查同步狀態

```python
from datetime import datetime, timedelta, timezone

# 設定呼叫的 deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("商品已同步")
    else:
        print("商品需要同步")
except Exception as e:
    print(f"逾時或錯誤: {e}")
```

### 7) 交易操作前驗證

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    完整檢查商品已可進行交易。
    僅在商品存在、已選擇且已同步時回傳 True。
    """

    # 步驟 1: 檢查商品是否存在
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"商品 {symbol} 不存在")
        return False
    print(f"商品存在")

    # 步驟 2: 檢查是否已選擇
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"商品尚未選擇,正在加入 Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # 步驟 3: 檢查同步
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"正在等待同步...")

        # 最多等待 5 秒
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"商品 {symbol} 無法同步")
            return False

    print(f"商品 {symbol} 已可進行交易")
    return True

# 用法
if await validate_symbol_ready(account, "EURUSD"):
    # 可安全下單
    print("正在進行交易...")
else:
    print("無法交易 - 商品尚未就緒")
```

---

## 📚 另請參閱

* [symbol_select](./symbol_select.md) - 在 Market Watch 中選擇/取消選擇商品
* [symbol_exist](./symbol_exist.md) - 檢查商品是否存在
* [symbol_info_tick](./symbol_info_tick.md) - 取得目前的 tick 資料(需要商品已同步)
* [symbol_info_integer](./symbol_info_integer.md) - 取得商品 integer 屬性
