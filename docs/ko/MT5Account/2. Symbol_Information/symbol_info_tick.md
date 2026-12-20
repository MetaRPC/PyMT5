# 심볼 현재 tick 가져오기

> **Request:** 심볼의 현재 tick 데이터(bid, ask, last, 거래량, 시간)를 가져옵니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_info_tick(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolInfoTick` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 심볼의 최신 tick 스냅샷을 bid/ask 가격, 거래량, 타임스탬프와 함께 가져옵니다.
* **왜 필요한가.** 호가, 스프레드 계산, 거래 전 신선도 확인을 위한 실시간 가격 데이터를 얻습니다.
* **언제 사용하는가.** 단일 tick 조회에 사용합니다. 연속 업데이트에는 스트리밍 메서드 `on_symbol_tick()`을 사용하세요.

---

## 🎯 목적

현재 시장 데이터를 얻는 데 사용합니다:

* UI에 실시간 bid/ask 가격 표시
* 현재 스프레드 계산
* 호가 신선도(tick 경과 시간) 확인
* Last 거래 가격과 거래량 조회
* 주문 전송 전 시장 데이터 검증
* 지연(latency) 모니터링을 위한 tick 타임스탬프 관찰

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참고하세요:
**-> [symbol_info_tick - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## 메서드 시그니처

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**요청 메시지:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**응답 메시지:**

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

## 🔽 입력

| 파라미터   | 타입                    | 설명          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (필수)        | 심볼 이름          |
| `deadline`    | `datetime` (선택)             | gRPC 호출의 데드라인(UTC datetime) |
| `cancellation_event` | `asyncio.Event` (선택) | 작업을 취소하기 위한 이벤트 |

---

## ⬆️ 출력

| 필드         | 타입     | Python 타입 | 설명                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | tick 시간, 브로커 서버 시간대 기준 Unix 타임스탬프(초)           |
| `time_utc`    | `int64`  | `int`       | UTC로 표현된 `time`(동일한 순간)    |
| `bid`         | `double` | `float`     | 현재 최우선 bid 가격                           |
| `ask`         | `double` | `float`     | 현재 최우선 ask 가격                           |
| `last`        | `double` | `float`     | Last 거래 가격(해당되는 경우)                  |
| `volume`      | `uint64` | `int`       | tick 거래량(tick 수)                    |
| `time_msc`    | `int64`  | `int`       | 브로커 서버 시간대 기준 tick 시간(밀리초)      |
| `time_msc_utc`| `int64`  | `int`       | UTC로 표현된 `time_msc`(동일한 순간)|
| `flags`       | `uint32` | `int`       | tick 플래그 비트마스크(MT5 tick flags)              |
| `volume_real` | `double` | `float`     | 실제 거래량(브로커가 제공하는 경우)              |

**반환 값:** 메서드는 모든 tick 데이터 필드를 담은 `MrpcMqlTick` 객체를 반환합니다.

---

## 🧩 참고 및 팁

* **자동 재연결:** 일시적인 gRPC 오류에 대비한 기본 보호 기능이 있으며 `execute_with_reconnect`를 통해 자동으로 재연결합니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한 대기합니다(또는 서버 타임아웃까지).
* **심볼 동기화:** 유효한 데이터를 얻으려면 심볼이 선택되고 동기화되어 있어야 합니다. bid/ask가 0이면 먼저 `symbol_select()`와 `symbol_is_synchronized()`를 호출하세요.
* **시간 필드:** `time`(초)와 `time_msc`(밀리초)는 브로커 서버 시간대 기준 Unix 타임스탬프입니다. 동일한 순간을 UTC로 얻으려면 `time_utc` / `time_msc_utc`를 사용하세요.
* **스프레드 계산:** Spread = `ask - bid`. Mid 가격 = `(ask + bid) / 2`.
* **거래량 필드:** `volume`은 tick 수(uint64)이고, `volume_real`은 실제 체결된 거래량(double)입니다.
* **flags 필드:** tick 속성(bid 변경, ask 변경, last 변경, 거래량 변경)을 나타내는 비트마스크입니다.
* **신선도 확인:** `time`을 현재 타임스탬프와 비교하여 오래된 데이터를 감지합니다.
* **0 값:** tick 데이터가 모두 0이면 심볼이 동기화되거나 선택되지 않았을 수 있습니다.

---

## 🔗 사용 예제

### 1) 현재 bid/ask와 스프레드 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 현재 tick 가져오기
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"심볼: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  중간가: {(tick.bid + tick.ask) / 2}")
```

### 2) tick 신선도 확인

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# tick을 가져와 경과 시간 확인
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tick 경과 시간: {age_seconds}초")

    if age_seconds > 5:
        print("경고: tick 데이터가 오래되었을 수 있습니다!")
    else:
        print("tick 데이터가 최신입니다")
else:
    print("사용 가능한 tick 시간이 없습니다")
```

### 3) tick을 가져오기 전에 심볼이 동기화되어 있는지 확인

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# 심볼이 동기화되어 있는지 확인
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"심볼 {symbol}이(가) 동기화되지 않음, 선택 중...")

    # 심볼 선택
    await account.symbol_select(symbol, True)

    # 동기화 대기
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"동기화됨: {sync_status.is_synchronized}")

# 이제 tick 가져오기
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) 거래량 정보 표시

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 거래량 데이터와 함께 tick 가져오기
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"거래량 정보:")
print(f"  Tick 거래량(건수): {tick.volume}")
print(f"  실제 거래량: {tick.volume_real}")
print(f"  Last 거래 가격: {tick.last}")
```

### 5) 타임스탬프를 읽기 쉬운 형식으로 변환

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# tick 가져오기
tick = await account.symbol_info_tick(symbol="GBPUSD")

# 타임스탬프 변환
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick 시간: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick 시간(ms): {time_msc_dt.isoformat()}")
    print(f"밀리초 정밀도: {tick.time_msc_utc % 1000}ms")
```

### 6) 타임아웃과 함께 tick 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# 취소 이벤트 생성
cancel_event = asyncio.Event()

# 데드라인 설정
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick 가져옴: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"타임아웃 또는 오류: {e}")
```

### 7) 거래 전 tick 데이터 검증

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """tick 데이터가 신선하고 거래에 유효한지 검증"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # bid/ask가 0이 아닌지 확인
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"잘못된 가격: bid={tick.bid}, ask={tick.ask}")
            return False

        # 스프레드가 적절한지 확인(0이 아니고 너무 넓지 않은지)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"잘못된 spread: {spread}")
            return False

        # tick 신선도 확인(10초 미만)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick이 너무 오래됨: {age}초")
                return False

        print(f"tick 검증 통과")
        return True

    except Exception as e:
        print(f"검증 오류: {e}")
        return False

# 사용:
if await validate_tick(account, "EURUSD"):
    print("주문을 넣을 준비됨")
else:
    print("tick 검증 실패, 거래할 수 없음")
```

---

## 📚 함께 보기

* [symbol_is_synchronized](./symbol_is_synchronized.md) - 심볼 동기화 상태 확인
* [symbol_select](./symbol_select.md) - Market Watch에서 심볼 선택/해제
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - 실시간 tick 업데이트 구독
* [symbol_info_double](./symbol_info_double.md) - 심볼 double 속성 가져오기
