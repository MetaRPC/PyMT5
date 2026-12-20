# 심볼 호가 세션 시간 가져오기

> **Request:** 심볼의 호가 세션 시작 및 종료 시간을 가져옵니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_info_session_quote(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolInfoSessionQuote` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 특정 요일에 대한 심볼의 호가 세션 시작 및 종료 시간을 가져옵니다.
* **왜 필요한가.** 심볼의 가격 호가를 언제 수신할 수 있는지 파악하고 시장 시간을 이해합니다.
* **언제 사용하는가.** 심볼의 호가 가용성을 확인하고, 자동 매매 일정을 계획하며, 시장 개장 시간을 검증할 때 사용합니다.

---

## 🎯 목적

호가 세션 일정을 조회할 때 사용합니다:

* 요일별 심볼의 호가 세션 시간 가져오기
* 가격 업데이트가 언제 제공되는지 확인
* 시장 개장/폐장 시간 검증
* 호가 모니터링 일정 계획
* 세션 중단(휴식) 이해
* 매매 세션과의 조율

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참고하세요:
**-> [symbol_info_session_quote - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## 메서드 시그니처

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

**요청 메시지:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**응답 메시지:**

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

## 🔽 입력

| 파라미터       | 타입                      | 설명                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (필수)          | 심볼 이름                  |
| `day_of_week`   | `DayOfWeek` (enum)        | 요일 (SUNDAY, MONDAY 등) |
| `session_index` | `int` (필수)          | 세션 인덱스 (보통 메인 세션은 0) |
| `deadline`    | `datetime` (선택)     | gRPC 호출의 데드라인 (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (선택) | 작업을 취소하기 위한 이벤트 |

---

## ⬆️ 출력

| 필드   | 타입        | Python 타입 | 설명           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | 세션 시작 시간 (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | 세션 종료 시간 (google.protobuf.Timestamp)   |

**반환 값:** 이 메서드는 `from` 및 `to` Timestamp 필드를 가진 `SymbolInfoSessionQuoteData` 객체를 반환합니다.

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

# 월요일 호가 세션 가져오기
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"From: {getattr(session, 'from').seconds}s, To: {session.to.seconds}s")
```

---

## 🧩 참고 및 팁

* **자동 재연결:** `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 기본 보호가 내장되어 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한 대기합니다(또는 서버 타임아웃이 발생할 때까지).
* **Timestamp 형식:** `from` 및 `to` 필드는 `seconds` 및 `nanos` 속성을 가진 `google.protobuf.Timestamp` 객체입니다.
* **시간 해석:** 시간은 지정된 요일의 자정(00:00)부터 경과한 초를 나타냅니다.
* **세션 인덱스:** 대부분의 심볼은 메인 세션 하나(인덱스 0)를 가집니다. 일부는 여러 세션(점심 휴식 등)을 가질 수 있습니다.
* **여러 세션:** 심볼이 하루에 여러 호가 세션을 가진 경우, 서로 다른 session_index 값(0, 1, 2...)을 사용하세요.
* **시간대:** 시간은 UTC가 아니라 브로커의 서버 시간대 기준입니다.
* **세션 없음:** 세션이 존재하지 않으면 메서드는 오류 또는 0 timestamp를 반환할 수 있습니다.

---

## 🔗 사용 예제

### 1) 월요일 호가 세션 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 월요일 호가 세션 가져오기
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"월요일 호가 세션:")
print(f"  From: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  To: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) 한 주의 모든 호가 세션 가져오기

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

print("EURUSD 호가 세션:")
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
        print(f"  {day_name:10s} 세션 없음")
```

### 3) timestamp를 읽기 쉬운 시간으로 변환하기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """protobuf Timestamp를 datetime.time으로 변환"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# 세션 가져오기
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# time 객체로 변환
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"호가 세션: {from_time} - {to_time}")
# 출력: 호가 세션: 00:00:00 - 23:59:59
```

### 4) 심볼이 특정 요일에 호가 세션을 가지는지 확인하기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """심볼이 지정된 요일에 호가 세션을 가지는지 확인"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # 세션에 유효한 시간(0이 아님)이 있는지 확인
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# 사용:
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD는 토요일에 호가가 있습니다")
else:
    print("EURUSD는 토요일에 호가가 없습니다")
```

### 5) 타임아웃과 함께 세션 가져오기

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
    print(f"세션을 성공적으로 가져왔습니다")
except Exception as e:
    print(f"타임아웃 또는 오류: {e}")
```

### 6) 여러 세션 확인하기 (점심 휴식)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """특정 요일에 대한 심볼의 모든 호가 세션 가져오기"""
    sessions = []
    session_index = 0

    while session_index < 10:  # 최대 10개 세션
        try:
            session = await account.symbol_info_session_quote(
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
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)}개의 호가 세션을 찾았습니다:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  세션 {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 함께 보기

* [symbol_info_session_trade](./symbol_info_session_trade.md) - 매매 세션 시간 가져오기
* [symbol_info_integer](./symbol_info_integer.md) - 다른 심볼 정수 속성 가져오기
* [symbol_info_double](./symbol_info_double.md) - 심볼 double 속성 가져오기
