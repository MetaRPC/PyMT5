# 取得商品目前的 Tick

> **請求:** 取得商品目前的 tick 資料(bid、ask、last、volume、time)。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_info_tick(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolInfoTick`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 取得商品最新的 tick 快照,包含 bid/ask 價格、volume 與時間戳記。
* **為何需要它。** 取得即時價格資料以供報價、spread 計算、交易前的新鮮度檢查。
* **何時使用。** 用於單次 tick 查詢。若需持續更新,請使用串流方法 `on_symbol_tick()`。

---

## 🎯 用途

用它來取得目前的市場資料:

* 在 UI 中顯示即時 bid/ask 價格
* 計算目前的 spread
* 檢查報價新鮮度(tick 時間差)
* 取得最後成交價格與 volume
* 下單前驗證市場資料
* 監控 tick 時間戳記以評估延遲

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_info_tick - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## 方法簽章

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**請求訊息:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**回覆訊息:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 輸入

| 參數        | 類型                    | 說明                 |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str`(必填)        | 商品名稱          |
| `deadline`    | `datetime`(選用)             | gRPC 呼叫的 deadline(UTC datetime) |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event |

---

## ⬆️ 輸出

| 欄位          | 類型     | Python 類型 | 說明                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Tick 時間,以經紀商伺服器時區表示的 Unix 時間戳記(秒)           |
| `time_utc`    | `int64`  | `int`       | 以 UTC 表示的 `time`(同一時刻)    |
| `bid`         | `double` | `float`     | 目前最佳 bid 價格                           |
| `ask`         | `double` | `float`     | 目前最佳 ask 價格                           |
| `last`        | `double` | `float`     | 最後成交價格(若適用)                  |
| `volume`      | `uint64` | `int`       | Tick volume(tick 數量)                    |
| `time_msc`    | `int64`  | `int`       | 以經紀商伺服器時區表示的 tick 時間(毫秒)      |
| `time_msc_utc`| `int64`  | `int`       | 以 UTC 表示的 `time_msc`(同一時刻)|
| `flags`       | `uint32` | `int`       | Tick 旗標位元遮罩(MT5 tick 旗標)              |
| `volume_real` | `double` | `float`     | 真實 volume(若經紀商提供)              |

**回傳值:** 此方法回傳帶有所有 tick 資料欄位的 `MrpcMqlTick` 物件。

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **商品同步:** 商品必須已選擇且已同步才會有有效資料。若 bid/ask 為零,請先呼叫 `symbol_select()` 與 `symbol_is_synchronized()`。
* **時間欄位:** `time`(秒)與 `time_msc`(毫秒)是以經紀商伺服器時區表示的 Unix 時間戳記。若需相同時刻的 UTC 表示,請使用 `time_utc` / `time_msc_utc`。
* **Spread 計算:** Spread = `ask - bid`。中間價 = `(ask + bid) / 2`。
* **Volume 欄位:** `volume` 是 tick 數量(uint64),`volume_real` 是實際成交量(double)。
* **Flags 欄位:** 指示 tick 屬性的位元遮罩(bid 變動、ask 變動、last 變動、volume 變動)。
* **新鮮度檢查:** 將 `time` 與目前時間戳記比較,以偵測過時的資料。
* **零值:** 若 tick 資料為零,商品可能尚未同步或選擇。

---

## 🔗 使用範例

### 1) 取得目前的 bid/ask 與 spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得目前的 tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"商品: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  中間價: {(tick.bid + tick.ask) / 2}")
```

### 2) 檢查 tick 新鮮度

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# 取得 tick 並檢查時間差
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tick 時間差: {age_seconds} 秒")

    if age_seconds > 5:
        print("警告: Tick 資料可能已過時!")
    else:
        print("Tick 資料為最新")
else:
    print("無可用的 tick 時間")
```

### 3) 取得 tick 前確保商品已同步

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# 檢查商品是否已同步
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"商品 {symbol} 尚未同步,正在選擇...")

    # 選擇商品
    await account.symbol_select(symbol, True)

    # 等待同步
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"已同步: {sync_status.is_synchronized}")

# 現在取得 tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) 顯示 volume 資訊

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得帶有 volume 資料的 tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Volume 資訊:")
print(f"  Tick volume(數量): {tick.volume}")
print(f"  真實 volume: {tick.volume_real}")
print(f"  最後成交價格: {tick.last}")
```

### 5) 將時間戳記轉換為可讀格式

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# 取得 tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# 轉換時間戳記
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick 時間: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick 時間(毫秒): {time_msc_dt.isoformat()}")
    print(f"毫秒精度: {tick.time_msc_utc % 1000}ms")
```

### 6) 取得 tick 並設定逾時

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# 建立 cancellation event
cancel_event = asyncio.Event()

# 設定 deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"已取得 tick: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"逾時或錯誤: {e}")
```

### 7) 交易前驗證 tick 資料

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """驗證 tick 資料為最新且適合交易"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # 檢查 bid/ask 非零
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"無效的價格: bid={tick.bid}, ask={tick.ask}")
            return False

        # 檢查 spread 是否合理(非零、非過寬)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"無效的 spread: {spread}")
            return False

        # 檢查 tick 新鮮度(不到 10 秒)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick 過舊: {age} 秒")
                return False

        print(f"Tick 驗證通過")
        return True

    except Exception as e:
        print(f"驗證錯誤: {e}")
        return False

# 用法
if await validate_tick(account, "EURUSD"):
    print("已可下單")
else:
    print("Tick 驗證失敗,無法交易")
```

---

## 📚 另請參閱

* [symbol_is_synchronized](./symbol_is_synchronized.md) - 檢查商品同步狀態
* [symbol_select](./symbol_select.md) - 在 Market Watch 中選擇/取消選擇商品
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - 訂閱即時 tick 更新
* [symbol_info_double](./symbol_info_double.md) - 取得商品 double 屬性
