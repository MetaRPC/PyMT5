# 取得商品保證金率

> **請求:** 取得商品與訂單類型的保證金率。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_info_margin_rate(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolInfoMarginRate`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 取得特定商品與訂單類型的起始與維持保證金率。
* **為何需要它。** 下單前計算保證金需求,了解槓桿條件。
* **何時使用。** 交易前用於估算保證金需求,尤其是針對不同的訂單類型(BUY/SELL)。

---

## 🎯 用途

用它來查詢保證金需求:

* 開倉前計算所需保證金
* 了解 BUY 與 SELL 訂單之間的保證金差異
* 估算槓桿對保證金的影響
* 交易前驗證可用保證金
* 比較不同商品的保證金需求
* 根據保證金可用性規劃部位大小

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_info_margin_rate - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## 方法簽章

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**請求訊息:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**回覆訊息:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 輸入

| 參數         | 類型                     | 說明                                  |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str`(必填)         | 商品名稱                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | 訂單類型(BUY、SELL 等)          |
| `deadline`    | `datetime`(選用)   | gRPC 呼叫的 deadline(UTC datetime) |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event |

---

## ⬆️ 輸出

| 欄位                      | 類型     | Python 類型 | 說明                            |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | 起始保證金率             |
| `maintenance_margin_rate` | `double` | `float`     | 維持保證金率         |

**回傳值:** 此方法回傳帶有保證金率欄位的 `SymbolInfoMarginRateData` 物件。

---

## 🧱 相關 enum(來自 proto)

> **備註:** 在 Python 程式碼中,請使用來自 market_info 模組的完整 enum 路徑。

### `ENUM_ORDER_TYPE`

定義於 `mt5-term-api-market-info.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | 市價買單 |
| `ORDER_TYPE_SELL` | 1 | 市價賣單 |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 掛單 |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 掛單 |
| `ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 掛單 |
| `ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 掛單 |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 掛單 |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 掛單 |
| `ORDER_TYPE_CLOSE_BY` | 8 | 以相反訂單平倉 |

**在 Python 中的用法:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得 BUY 訂單的保證金率
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"起始保證金率: {rates.initial_margin_rate}")
print(f"維持保證金率: {rates.maintenance_margin_rate}")
```

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **保證金率的意義:**
  - **起始保證金率:** 開倉時使用的比率(乘以合約價值)
  - **維持保證金率:** 維持未平倉部位時使用的比率
* **比率差異:** 同一商品的 BUY 與 SELL 訂單可能有不同的保證金率。
* **對沖帳戶:** 在對沖帳戶上,BUY 與 SELL 的保證金率通常相同。
* **Netting 帳戶:** 在 netting 帳戶上,保證金計算可能因部位方向而異。
* **計算:** 所需保證金 = (合約大小 × Volume × 價格) × 保證金率
* **UUID 處理:** 若未提供,終端機實例的 UUID 會由伺服器自動產生。
  若需明確控制(例如在串流情境中),請將 `id_=uuid4()` 傳入建構式。

---

## 🔗 使用範例

### 1) 取得 BUY 訂單的保證金率

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得 BUY 訂單的保證金率
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY 訂單保證金率:")
print(f"  起始: {rates.initial_margin_rate}")
print(f"  維持: {rates.maintenance_margin_rate}")
```

### 2) 比較 BUY 與 SELL 保證金率

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得 BUY 保證金率
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# 取得 SELL 保證金率
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD 保證金率:")
print(f"  BUY  - 起始: {buy_rates.initial_margin_rate}, 維持: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - 起始: {sell_rates.initial_margin_rate}, 維持: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  兩個方向的保證金率相同(對沖帳戶)")
else:
    print("  保證金率不同(請檢查帳戶類型)")
```

### 3) 交易前計算所需保證金

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """計算開倉所需的保證金"""

    # 取得保證金率
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # 取得合約大小
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # 取得目前價格(BUY 用 ASK,SELL 用 BID)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # 計算保證金
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# 用法
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"1.0 lot EURUSD BUY 所需保證金: ${margin:.2f}")
```

### 4) 檢查是否有足夠的可用保證金

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """檢查帳戶是否有足夠的保證金可開倉"""

    # 計算所需保證金(來自前一個範例)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # 取得可用保證金
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # 檢查是否足夠
    if free_margin >= required_margin:
        print(f"[OK] 保證金充足:")
        print(f"  需要: ${required_margin:.2f}")
        print(f"  可用: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] 保證金不足:")
        print(f"  需要: ${required_margin:.2f}")
        print(f"  可用: ${free_margin:.2f}")
        print(f"  差額: ${required_margin - free_margin:.2f}")
        return False

# 用法
if await can_open_position(account, "EURUSD", 2.0):
    print("此帳戶有足夠的可用保證金可開立 2.0 lot 部位(依此估算)")
```

### 5) 取得保證金率並設定逾時

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# 設定 deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"已取得保證金率: {rates.initial_margin_rate}")
except Exception as e:
    print(f"逾時或錯誤: {e}")
```

### 6) 比較不同商品的保證金需求

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """比較多個商品的保證金需求"""

    print(f"{'Symbol':<10} {'Initial Rate':<15} {'Maintenance Rate':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# 用法
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 另請參閱

* [symbol_info_double](./symbol_info_double.md) - 取得商品 double 屬性(合約大小、價格)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - 計算特定訂單參數的保證金
* [account_info_double](../1. Account_Information/account_info_double.md) - 取得帳戶保證金資訊
