# 取得商品交易工作階段時間

> **請求:** 取得商品的交易工作階段開始與結束時間。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_info_session_trade(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolInfoSessionTrade`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 取得商品在一週中特定某日的交易工作階段開始與結束時間。
* **為何需要它。** 了解何時可對商品下單,認識交易時間與報價時間的差異。
* **何時使用。** 用於檢查何時允許交易、驗證下單時間、規劃自動交易排程。

---

## 🎯 用途

用它來查詢交易工作階段排程:

* 取得商品每日的交易工作階段時間
* 檢查何時允許下單
* 驗證交易時間與報價時間
* 規劃自動交易排程
* 了解工作階段中斷
* 與市場時間協調

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_info_session_trade - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## 方法簽章

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**請求訊息:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**回覆訊息:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 輸入

| 參數            | 類型                      | 說明                         |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str`(必填)          | 商品名稱                  |
| `day_of_week`   | `DayOfWeek` (enum)        | 一週中某日(SUNDAY、MONDAY 等) |
| `session_index` | `int`(必填)          | 工作階段索引(主工作階段通常為 0) |
| `deadline`    | `datetime`(選用)     | gRPC 呼叫的 deadline(UTC datetime) |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event |

---

## ⬆️ 輸出

| 欄位    | 類型        | Python 類型 | 說明                  |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | 工作階段開始時間(google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | 工作階段結束時間(google.protobuf.Timestamp)   |

**回傳值:** 此方法回傳帶有 `from` 與 `to` Timestamp 欄位的 `SymbolInfoSessionTradeData` 物件。

---

## 🧱 相關 enum(來自 proto)

> **備註:** 在 Python 程式碼中,請直接使用來自 market_info 模組的常數。

### `DayOfWeek`

定義於 `mt5-term-api-market-info.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SUNDAY` | 0 | 星期日 |
| `MONDAY` | 1 | 星期一 |
| `TUESDAY` | 2 | 星期二 |
| `WEDNESDAY` | 3 | 星期三 |
| `THURSDAY` | 4 | 星期四 |
| `FRIDAY` | 5 | 星期五 |
| `SATURDAY` | 6 | 星期六 |

**在 Python 中的用法:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得週一的交易工作階段
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"交易時間: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **Timestamp 格式:** `from` 與 `to` 欄位為 `google.protobuf.Timestamp` 物件,具有 `seconds` 與 `nanos` 屬性。
* **時間解讀:** 時間代表指定日期自午夜(00:00)起的秒數。
* **工作階段索引:** 大多數商品有一個主工作階段(索引 0)。有些可能有多個工作階段(午休等)。
* **多個工作階段:** 若商品每日有多個交易工作階段,請使用不同的 session_index 值(0、1、2...)。
* **時區:** 時間使用經紀商的伺服器時區,而非 UTC。
* **無工作階段:** 若工作階段不存在,此方法可能回傳錯誤或零時間戳記。
* **交易 vs 報價工作階段:** 交易工作階段(可下單時)可能與報價工作階段(價格更新時)不同。請同時使用兩種方法以了解完整的市場排程。

---

## 🔗 使用範例

### 1) 取得週一交易工作階段

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得週一交易工作階段
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"週一交易工作階段:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) 取得整週的交易工作階段

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "星期日",
    market_info_pb2.MONDAY: "星期一",
    market_info_pb2.TUESDAY: "星期二",
    market_info_pb2.WEDNESDAY: "星期三",
    market_info_pb2.THURSDAY: "星期四",
    market_info_pb2.FRIDAY: "星期五",
    market_info_pb2.SATURDAY: "星期六"
}

print("EURUSD 交易工作階段:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} 無工作階段")
```

### 3) 比較交易與報價工作階段

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得交易工作階段
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# 取得報價工作階段
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD 週一工作階段:")
print(f"  交易: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  報價: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  交易與報價工作階段不同!")
```

### 4) 檢查目前是否允許交易

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """檢查目前時間是否允許交易"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # datetime 中週一=1,enum 中週一=1
    if day_of_week == 7:  # 星期日
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # 目前時間,自午夜起的秒數
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # 檢查是否在交易工作階段內
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# 用法
if await is_trading_allowed(account, "EURUSD"):
    print("允許交易")
else:
    print("交易已關閉")
```

### 5) 取得某日的所有工作階段(多個工作階段)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """取得商品在特定某日的所有交易工作階段"""
    sessions = []
    session_index = 0

    while session_index < 10:  # 最多 10 個工作階段
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # 檢查工作階段是否有效
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# 用法
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"找到 {len(sessions)} 個交易工作階段:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  工作階段 {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) 取得工作階段並設定逾時

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"已成功取得工作階段")
except Exception as e:
    print(f"逾時或錯誤: {e}")
```

---

## 📚 另請參閱

* [symbol_info_session_quote](./symbol_info_session_quote.md) - 取得報價工作階段時間
* [symbol_info_integer](./symbol_info_integer.md) - 取得其他商品 integer 屬性
* [symbol_info_double](./symbol_info_double.md) - 取得商品 double 屬性
