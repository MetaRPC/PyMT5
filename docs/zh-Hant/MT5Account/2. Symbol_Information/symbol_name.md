# 依索引取得商品名稱

> **請求:** 依索引位置取得商品名稱。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_name(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolName`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 依商品清單中的數字索引位置取得商品名稱。
* **為何需要它。** 依序列舉商品,以程式方式逐一走訪可用商品。
* **何時使用。** 搭配 `symbols_total()` 使用,以走訪所有商品或 Market Watch 商品。

---

## 🎯 用途

用它來列舉商品:

* 逐一走訪所有可用商品
* 依位置取得 Market Watch 商品
* 以程式方式建立商品清單
* 實作商品選擇 UI
* 探索可用的交易工具
* 將索引位置對應至商品名稱

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_name - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## 方法簽章

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**請求訊息:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**回覆訊息:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 輸入

| 參數          | 類型                    | 說明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int`(必填)        | 商品索引(從零開始,起始於 0)                |
| `selected`    | `bool`(必填)       | True = 僅 Market Watch,False = 所有可用商品 |
| `deadline`    | `datetime`(選用)   | gRPC 呼叫的 deadline(UTC datetime)               |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event                    |

---

## ⬆️ 輸出

| 欄位   | 類型     | Python 類型 | 說明                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | 指定索引位置的商品名稱 |

**回傳值:** 此方法回傳 `SymbolNameData` 物件,其 `name` 欄位包含商品名稱。

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **存取該值:** 回傳的物件有一個 `.name` 欄位,包含商品名稱字串。
* **索引範圍:** 有效索引為 0 到 `symbols_total() - 1`。超出範圍的索引會引發錯誤。
* **Selected vs all:** Market Watch 商品使用 `selected=True`,所有經紀商商品使用 `selected=False`。
* **順序相依性:** 若 Market Watch 被修改,商品順序可能在不同呼叫之間變動。
* **從零開始的索引:** 第一個商品位於索引 0,而非 1。
* **搭配 symbols_total:** 請先呼叫 `symbols_total()` 以取得有效的索引範圍。

---

## 🔗 使用範例

### 1) 取得所有 Market Watch 商品

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """取得 Market Watch 中所有商品的清單"""

    # 取得 Market Watch 商品的總數
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"在 Market Watch 中找到 {total} 個商品")

    # 走訪並收集所有商品名稱
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# 用法
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch 商品: {mw_symbols}")
```

### 2) 取得經紀商提供的所有可用商品

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """取得經紀商提供的所有商品清單"""

    # 取得所有商品的總數
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"從經紀商找到共 {total} 個商品")

    # 走訪並收集所有商品名稱
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# 用法
all_symbols = await get_all_broker_symbols(account)
print(f"可用商品總數: {len(all_symbols)}")
```

### 3) 列印前 10 個 Market Watch 商品

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """顯示 Market Watch 中的前 N 個商品"""

    print(f"前 {count} 個 Market Watch 商品:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] 索引 {i}: {e}")
            break

# 用法
await print_first_symbols(account, count=10)
```

### 4) 尋找符合模式的商品

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """尋找符合文字模式的商品"""

    # 取得總數
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # 搜尋符合的商品
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# 用法
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"找到 {len(usd_symbols)} 個包含 'USD' 的商品: {usd_symbols}")
```

### 5) 比較 Market Watch 與所有可用商品

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """比較 Market Watch 商品與所有可用商品"""

    # 取得 Market Watch 商品
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # 取得所有經紀商商品
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"商品統計:")
    print(f"  Market Watch: {mw_total} 個商品")
    print(f"  經紀商提供: {all_total} 個商品")
    print(f"  不在 Market Watch 中: {all_total - mw_total} 個商品")

# 用法
await compare_symbol_lists(account)
```

### 6) 取得商品並處理錯誤

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """取得商品並進行穩健的錯誤處理"""

    symbols = []

    try:
        # 取得總數
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # 走訪並處理錯誤
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"取得索引 {i} 的商品時發生錯誤: {e}")
                # 繼續處理下一個商品
                continue

        print(f"已成功取得 {total} 個中的 {len(symbols)} 個商品")

    except Exception as e:
        print(f"取得商品數量時發生錯誤: {e}")

    return symbols

# 用法
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) 取得商品名稱並設定逾時

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# 設定 deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"第一個商品: {symbol_data.name}")
except Exception as e:
    print(f"逾時或錯誤: {e}")
```

### 8) 建立帶有中繼資料的商品字典

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """建立將索引對應至商品資訊的字典"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # 取得額外資訊
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# 用法
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 另請參閱

* [symbols_total](./symbols_total.md) - 取得商品總數(呼叫 symbol_name 前使用)
* [symbol_exist](./symbol_exist.md) - 檢查特定商品是否存在
* [symbol_select](./symbol_select.md) - 從 Market Watch 新增/移除商品
