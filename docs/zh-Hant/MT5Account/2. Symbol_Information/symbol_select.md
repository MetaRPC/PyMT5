# 從 Market Watch 新增或移除商品

> **請求:** 從 Market Watch 視窗新增或移除商品,使其可用於交易與資料訂閱。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_select(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolSelect`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 從 Market Watch 視窗新增或移除商品(使商品可用/不可用於交易與訂閱)。
* **為何需要它。** 交易或訂閱商品資料前所必需 - MT5 只允許對 Market Watch 中的商品進行操作。
* **何時使用。** 在針對某商品進行任何交易操作或資料訂閱之前;在清理未使用的商品時。

---

## 🎯 用途

用它來管理 Market Watch:

* 交易前將商品加入 Market Watch
* 啟用商品以供報價訂閱
* 移除未使用的商品以降低負擔
* 以程式方式準備交易環境
* 交易工作階段後清理 Market Watch
* 確認商品可供操作

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_select - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## 方法簽章

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**請求訊息:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**回覆訊息:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 輸入

| 參數          | 類型                    | 說明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str`(必填)        | 商品名稱(例如 "EURUSD"、"BTCUSD")                  |
| `select`      | `bool`(必填)       | `True` = 加入 Market Watch,`False` = 移除          |
| `deadline`    | `datetime`(選用)   | gRPC 呼叫的 deadline(UTC datetime)               |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event                    |

---

## ⬆️ 輸出

| 欄位      | 類型   | Python 類型 | 說明                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | 若操作成功則為 `True`,失敗則為 `False`         |

**回傳值:** 此方法回傳帶有成功狀態的 `SymbolSelectData` 物件。

---

## 🧱 相關 enum

此方法未使用任何 enum。

---

## 🧩 備註與提示

* **交易前必需:** 商品必須在 Market Watch 中,你才能交易它或訂閱其資料。
* **冪等操作:** 新增已選擇的商品或移除已移除的商品會回傳成功。
* **不存在的商品:** 選擇不存在的商品會回傳 `success=False`。
* **Market Watch 管理:** 用它以程式方式管理 MT5 中哪些商品為可見。
* **效能:** 從 Market Watch 移除未使用的商品可提升效能並降低網路流量。
* **商品群組:** 有些經紀商會將商品分組 - 請確保商品名稱完全正確,包含後綴。
* **區分大小寫:** 商品名稱區分大小寫(通常為大寫)。
* **成功指標:** 務必檢查 `data.success` 以確認操作已成功完成。

---

## 🔗 使用範例

### 1) 將商品加入 Market Watch(建議做法)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """交易前將商品加入 Market Watch"""

    # 新增商品
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} 已加入 Market Watch")
        return True
    else:
        print(f"無法將 {symbol} 加入 Market Watch")
        return False

# 用法
success = await add_to_market_watch(account, "EURUSD")
```

### 2) 從 Market Watch 移除商品

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """從 Market Watch 移除商品以進行清理"""

    # 移除商品
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} 已從 Market Watch 移除")
        return True
    else:
        print(f"無法移除 {symbol}")
        return False

# 用法
await remove_from_market_watch(account, "GBPJPY")
```

### 3) 新增多個商品並處理錯誤

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """將多個商品加入 Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\n已新增: {len(results['added'])}, 失敗: {len(results['failed'])}")
    return results

# 用法
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) 設定交易環境

```python
async def setup_trading_symbols(account: MT5Account):
    """交易工作階段前設定商品"""

    # 定義所需的商品
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("正在設定交易環境...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} 已就緒")
        else:
            print(f"  {symbol} 失敗 - 請檢查商品名稱")
            return False

    print("所有商品皆已可供交易!")
    return True

# 用法
if await setup_trading_symbols(account):
    print("正在啟動交易策略...")
```

### 5) 清理未使用的商品

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """移除指定商品以外的所有商品"""

    # 取得目前 Market Watch 中的所有商品

    # 取得商品總數
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # 先收集所有名稱: 移除商品時索引會位移,
    # 因此不要在依索引走訪清單的同時移除。
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # 接著在另一個迴圈中移除不在保留清單中的商品
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"已移除: {symbol}")

    print(f"\n已從 Market Watch 移除 {len(removed)} 個商品")
    return removed

# 用法
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) 驗證商品選擇並設定逾時

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """選擇商品並設定逾時"""

    # 計算 deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "加入至" if select else "移除自"
        verb = "加入" if select else "移除"
        if data.success:
            print(f"{symbol} 已{action} Market Watch")
        else:
            print(f"無法{verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"選擇 {symbol} 時逾時或發生錯誤: {e}")
        return False

# 用法
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) 為策略準備商品

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    為交易策略準備 Market Watch

    Args:
        strategy_symbols: {symbol: should_select} 的字典
    """

    print("正在為策略設定 Market Watch...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "正在新增" if should_select else "正在移除"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "至" if should_select else "自"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\n結果: {success_count} 個成功, {fail_count} 個失敗")

    if fail_count > 0:
        print("WARNING: 有些商品失敗 - 請檢查商品名稱")
        return False

    return True

# 用法
strategy_config = {
    "EURUSD": True,   # 新增
    "GBPUSD": True,   # 新增
    "USDJPY": True,   # 新增
    "XAUUSD": False,  # 移除
    "BTCUSD": False   # 移除
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch 已成功設定!")
```

---

## 📚 另請參閱

* [symbol_exist](./symbol_exist.md) - 檢查商品是否存在於伺服器
* [symbol_name](./symbol_name.md) - 依索引取得商品名稱
* [symbols_total](./symbols_total.md) - 取得商品總數
* [symbol_info_tick](./symbol_info_tick.md) - 取得商品 tick 資料(需要先選擇商品)
