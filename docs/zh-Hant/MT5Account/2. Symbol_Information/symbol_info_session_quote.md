# 取得商品報價工作階段時間

> **請求:** 取得商品的報價工作階段開始與結束時間。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_info_session_quote(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolInfoSessionQuote`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 取得商品在一週中特定某日的報價工作階段開始與結束時間。
* **為何需要它。** 了解何時可接收商品的價格報價,認識市場時間。
* **何時使用。** 用於檢查商品報價的可用性、規劃自動交易排程、驗證市場開盤時間。

---

## 🎯 用途

用它來查詢報價工作階段排程:

* 取得商品每日的報價工作階段時間
* 檢查何時可取得價格更新
* 驗證市場開盤/收盤時間
* 規劃報價監控排程
* 了解工作階段中斷
* 與交易工作階段協調

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_info_session_quote - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## 方法簽章

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**請求訊息:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**回覆訊息:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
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

**回傳值:** 此方法回傳帶有 `from` 與 `to` Timestamp 欄位的 `SymbolInfoSessionQuoteData` 物件。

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

# 取得週一的報價工作階段
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"From: {getattr(session, 'from').seconds}s, To: {session.to.seconds}s")
```

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **Timestamp 格式:** `from` 與 `to` 欄位為 `google.protobuf.Timestamp` 物件,具有 `seconds` 與 `nanos` 屬性。
* **時間解讀:** 時間代表指定日期自午夜(00:00)起的秒數。
* **工作階段索引:** 大多數商品有一個主工作階段(索引 0)。有些可能有多個工作階段(午休等)。
* **多個工作階段:** 若商品每日有多個報價工作階段,請使用不同的 session_index 值(0、1、2...)。
* **時區:** 時間使用經紀商的伺服器時區,而非 UTC。
* **無工作階段:** 若工作階段不存在,此方法可能回傳錯誤或零時間戳記。

---

## 🔗 使用範例

### 1) 取得週一報價工作階段

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得週一報價工作階段
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"週一報價工作階段:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) 取得整週的報價工作階段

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

print("EURUSD 報價工作階段:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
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

### 3) 將 timestamp 轉換為可讀時間

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """將 protobuf Timestamp 轉換為 datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# 取得工作階段
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# 轉換為 time 物件
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"報價工作階段: {from_time} - {to_time}")
# 輸出: 報價工作階段: 00:00:00 - 23:59:59
```

### 4) 檢查商品在特定某日是否有報價工作階段

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """檢查商品在指定某日是否有報價工作階段"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # 檢查工作階段是否有有效時間(非零)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# 用法
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD 在星期六有報價")
else:
    print("EURUSD 在星期六沒有報價")
```

### 5) 取得工作階段並設定逾時

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"已成功取得工作階段")
except Exception as e:
    print(f"逾時或錯誤: {e}")
```

### 6) 檢查多個工作階段(午休)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """取得商品在特定某日的所有報價工作階段"""
    sessions = []
    session_index = 0

    while session_index < 10:  # 最多 10 個工作階段
        try:
            session = await account.symbol_info_session_quote(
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
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"找到 {len(sessions)} 個報價工作階段:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  工作階段 {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 另請參閱

* [symbol_info_session_trade](./symbol_info_session_trade.md) - 取得交易工作階段時間
* [symbol_info_integer](./symbol_info_integer.md) - 取得其他商品 integer 屬性
* [symbol_info_double](./symbol_info_double.md) - 取得商品 double 屬性
