# 取得商品總數

> **請求:** 交易平台上可用商品的總數。

**API 資訊:**

* **低階 API:** `MT5Account.symbols_total(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolsTotal`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 取得平台上可用商品的總數。
* **為何需要它。** 檢查有多少商品可用,無論是所有商品或僅 Market Watch 商品。
* **何時使用。** 用於快速取得商品數量。若要逐一走訪商品,請優先使用 `symbol_params_many()`(單次呼叫)而非多次 `symbol_name()` 呼叫。

---

## 🎯 用途

用它來取得商品數量:

* 檢查平台上的商品總數
* 計算 Market Watch 中的商品數量
* 驗證商品的可用性
* 走訪商品前的快速檢查
* 監控商品清單的變化

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbols_total - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## 方法簽章

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**請求訊息:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**回覆訊息:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**參數對應:**
- Python 參數 `selected_only` 對應至 protobuf 欄位 `mode`

---

## 🔽 輸入

| 參數          | 類型                    | 說明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool`(必填)     | True = 僅計算 Market Watch 商品,False = 計算全部 |
| `deadline`    | `datetime`(選用)   | gRPC 呼叫的 deadline(UTC datetime)              |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event                    |

**用法:**

```python
from datetime import datetime, timedelta

# 計算所有商品
data = await account.symbols_total(selected_only=False)

# 僅計算 Market Watch 商品
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ 輸出 - `SymbolsTotalData`

| 欄位    | 類型    | Python 類型 | 說明                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | 商品總數                          |

**回傳值:** 此方法回傳帶有 `total` 欄位的 `SymbolsTotalData` 物件。

---

## 🧱 相關 enum(來自 proto)

此方法未使用任何 enum。

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護以對抗暫時性的 gRPC 錯誤。
* **Market Watch vs 全部:** `selected_only=True` 僅計算 Market Watch 中可見的商品;`False` 計算所有可用商品。
* **需要連線:** 請先呼叫 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **執行緒安全:** 可從多個 asyncio 工作併發呼叫。
* **效能:** 這是輕量的呼叫 - 可自由用於操作前的驗證。
* **回傳類型:** 此方法回傳 `SymbolsTotalData` protobuf 物件(Python 類型與欄位類型相符)。

---

## 🔗 使用範例

### 1) 取得商品總數

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # 計算所有商品
        data_all = await account.symbols_total(selected_only=False)
        print(f"可用商品總數: {data_all.total}")

        # 計算 Market Watch 商品
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch 商品數: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 比較 Market Watch 與所有商品

```python
async def compare_symbol_counts(account: MT5Account):
    """比較 Market Watch 與所有可用商品"""
    # 取得數量
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\n商品統計:")
    print(f"  所有可用: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  不在 Market Watch 中: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# 用法:
stats = await compare_symbol_counts(account)
```

### 3) 檢查是否有可用商品

```python
async def has_symbols(account: MT5Account) -> bool:
    """檢查是否有任何可用商品"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] 有 {data.total} 個商品可用")
        return True
    else:
        print("[WARNING] 無可用商品")
        return False

# 用法:
if await has_symbols(account):
    print("已可交易")
```

### 4) 監控商品數量變化

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """監控商品數量的變化"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] 商品已加入 Market Watch: 共 {count} 個")
                else:
                    print(f"[-] 商品已從 Market Watch 移除: 共 {count} 個")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} 個商品")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 用法:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) 走訪前驗證

```python
async def iterate_symbols_safe(account: MT5Account):
    """安全地走訪商品並進行驗證"""
    # 先檢查數量
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Market Watch 中無商品")
        return []

    print(f"[OK] 找到 {data.total} 個商品")

    # 現在可安全走訪
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# 用法:
symbols = await iterate_symbols_safe(account)
print(f"商品: {symbols}")
```

### 6) 計算 Market Watch 使用率

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """計算 Market Watch 的使用率統計"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watch 使用率:")
    print(f"  使用 {total} 個中的 {used} 個商品 ({usage_pct:.1f}%)")

    return result

# 用法:
usage = await calculate_mw_usage(account)
```

### 7) 等待商品載入

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """等待直到有最少數量的商品可用"""
    import time
    start_time = time.time()

    print(f"正在等待至少 {min_symbols} 個商品...")

    while True:
        # 檢查逾時
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"逾時: {timeout_seconds} 秒後商品仍未載入")

        # 檢查商品數量
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] 已載入 {count} 個商品")
            return count

        print(f"[INFO] 等待中... ({count} 個商品)")
        await asyncio.sleep(check_interval)

# 用法:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) 記錄商品統計

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """記錄完整的商品統計"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("商品統計")
    logging.info("=" * 60)
    logging.info(f"可用商品總數: {all_data.total}")
    logging.info(f"Market Watch 商品數: {mw_data.total}")
    logging.info(f"隱藏的商品數: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# 用法:
await log_symbol_statistics(account)
```

---

## 常見模式

### 快速數量檢查

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """取得 Market Watch 商品數量"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### 驗證商品已載入

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """檢查商品是否已載入"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 另請參閱

* [symbol_params_many](./symbol_params_many.md) - 取得所有商品的完整參數(走訪時建議使用)
* [symbol_name](./symbol_name.md) - 依索引取得商品名稱
* [symbol_exist](./symbol_exist.md) - 檢查特定商品是否存在
* [symbol_select](./symbol_select.md) - 從 Market Watch 新增/移除商品
