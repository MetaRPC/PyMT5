# 심볼 거래 세션 시간 가져오기

> **Request:** 심볼의 거래 세션 시작 및 종료 시간을 조회합니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_info_session_trade(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolInfoSessionTrade` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 특정 요일에 대한 심볼의 거래 세션 시작 및 종료 시간을 조회합니다.
* **왜 필요한가.** 심볼에 대해 언제 거래를 넣을 수 있는지 알고, 트레이딩 시간과 호가 시간의 차이를 이해합니다.
* **언제 사용하는가.** 거래가 언제 허용되는지 확인하고, 주문 넣는 시간을 검증하고, 자동 트레이딩 스케줄을 계획할 때 사용합니다.

---

## 🎯 목적

거래 세션 스케줄을 조회할 때 사용합니다:

* 각 요일에 대한 심볼 거래 세션 시간 가져오기
* 주문 넣기가 언제 허용되는지 확인
* 트레이딩 시간과 호가 시간 검증
* 자동 트레이딩 스케줄 계획
* 세션 중단 시간 이해
* 마켓 시간과의 조율

---

## 📚 튜토리얼

예제와 함께 한 줄씩 설명하는 상세한 내용은 다음을 참조하세요:
**-> [symbol_info_session_trade - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## 메서드 시그니처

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

**요청 메시지:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**응답 메시지:**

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

## 🔽 입력

| 파라미터       | 타입                      | 설명                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (필수)          | 심볼 이름                  |
| `day_of_week`   | `DayOfWeek` (enum)        | 요일 (SUNDAY, MONDAY 등) |
| `session_index` | `int` (필수)          | 세션 인덱스 (메인 세션은 보통 0) |
| `deadline`    | `datetime` (선택)     | gRPC 호출의 데드라인 (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (선택) | 작업을 취소하는 이벤트 |

---

## ⬆️ 출력

| 필드   | 타입        | Python 타입 | 설명           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | 세션 시작 시간 (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | 세션 종료 시간 (google.protobuf.Timestamp)   |

**반환 값:** 이 메서드는 `from`과 `to` Timestamp 필드를 가진 `SymbolInfoSessionTradeData` 객체를 반환합니다.

---

## 🧱 관련 enum(proto에서)

> **참고:** Python 코드에서는 market_info 모듈의 상수를 직접 사용하세요.

### `DayOfWeek`

`mt5-term-api-market-info.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SUNDAY` | 0 | 일요일 |
| `MONDAY` | 1 | 월요일 |
| `TUESDAY` | 2 | 화요일 |
| `WEDNESDAY` | 3 | 수요일 |
| `THURSDAY` | 4 | 목요일 |
| `FRIDAY` | 5 | 금요일 |
| `SATURDAY` | 6 | 토요일 |

**Python에서의 사용:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 월요일 트레이딩 세션 가져오기
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"거래 시간: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 참고 및 팁

* **자동 재연결:** `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 내장 보호 기능이 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 타임아웃까지) 대기합니다.
* **Timestamp 형식:** `from`과 `to` 필드는 `seconds`와 `nanos` 속성을 가진 `google.protobuf.Timestamp` 객체입니다.
* **시간 해석:** 시간은 지정된 요일의 자정(00:00)부터의 초 수를 나타냅니다.
* **세션 인덱스:** 대부분의 심볼은 하나의 메인 세션(인덱스 0)을 가집니다. 일부는 여러 세션(점심 휴식 등)을 가질 수 있습니다.
* **여러 세션:** 심볼이 하루에 여러 거래 세션을 가지는 경우, 서로 다른 session_index 값(0, 1, 2...)을 사용하세요.
* **타임존:** 시간은 UTC가 아니라 브로커 서버 타임존 기준입니다.
* **세션 없음:** 세션이 존재하지 않으면 메서드는 오류 또는 0 타임스탬프를 반환할 수 있습니다.
* **거래 세션 vs 호가 세션:** 거래 세션(주문을 넣을 수 있는 시간)은 호가 세션(가격이 업데이트되는 시간)과 다를 수 있습니다. 전체 마켓 스케줄을 이해하려면 두 메서드를 모두 사용하세요.

---

## 🔗 사용 예제

### 1) 월요일 거래 세션 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 월요일 거래 세션 가져오기
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"월요일 거래 세션:")
print(f"  시작: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  종료: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) 주간 전체 거래 세션 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "일요일",
    market_info_pb2.MONDAY: "월요일",
    market_info_pb2.TUESDAY: "화요일",
    market_info_pb2.WEDNESDAY: "수요일",
    market_info_pb2.THURSDAY: "목요일",
    market_info_pb2.FRIDAY: "금요일",
    market_info_pb2.SATURDAY: "토요일"
}

print("EURUSD 거래 세션:")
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
        print(f"  {day_name:10s} 세션 없음")
```

### 3) 거래 세션과 호가 세션 비교

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 거래 세션 가져오기
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# 호가 세션 가져오기
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD 월요일 세션:")
print(f"  거래: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  호가: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  거래 세션과 호가 세션이 다릅니다!")
```

### 4) 지금 거래가 허용되는지 확인

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """현재 시간에 거래가 허용되는지 확인"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # datetime에서 Monday=1, enum에서 Monday=1
    if day_of_week == 7:  # 일요일
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # 자정부터의 현재 시간(초)
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # 트레이딩 세션 범위 내인지 확인
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# 사용:
if await is_trading_allowed(account, "EURUSD"):
    print("거래가 허용됩니다 (ALLOWED)")
else:
    print("거래가 마감되었습니다 (CLOSED)")
```

### 5) 한 요일의 모든 세션 가져오기 (여러 세션)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """특정 요일에 대한 심볼의 모든 거래 세션 가져오기"""
    sessions = []
    session_index = 0

    while session_index < 10:  # 최대 10개 세션
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # 세션이 유효한지 확인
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

# 사용:
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)}개의 거래 세션을 찾았습니다:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  세션 {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) 타임아웃과 함께 세션 가져오기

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
    print(f"세션을 성공적으로 조회했습니다")
except Exception as e:
    print(f"타임아웃 또는 오류: {e}")
```

---

## 📚 함께 보기

* [symbol_info_session_quote](./symbol_info_session_quote.md) - 호가 세션 시간 가져오기
* [symbol_info_integer](./symbol_info_integer.md) - 기타 심볼 정수 속성 가져오기
* [symbol_info_double](./symbol_info_double.md) - 심볼 double 속성 가져오기
