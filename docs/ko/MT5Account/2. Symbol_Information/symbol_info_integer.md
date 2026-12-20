# 심볼 정수 속성 가져오기

> **Request:** 심볼의 정수 타입 속성 값을 가져옵니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolInfoInteger` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 심볼의 단일 정수 타입 속성 값을 가져옵니다(DIGITS, SPREAD, TRADE_MODE 등).
* **왜 필요한가.** 모든 심볼 데이터를 가져오지 않고 특정 정수 심볼 속성을 얻습니다.
* **언제 사용하는가.** 여러 속성은 `symbol_params_many()`를 사용하세요. 단일 속성 조회에는 이 메서드를 사용하세요.

---

## 🎯 목적

특정 정수 심볼 속성을 조회할 때 사용합니다:

* 심볼 자릿수(소수점 자리) 가져오기
* points 단위 현재 spread 확인
* 트레이딩 모드 및 실행 모드 조회
* 타임스탬프(시작 시간, 만료) 가져오기
* volume 파라미터 확인
* 거래 stops 및 freeze 레벨 가져오기
* swap 롤오버 설정 조회
* 주문 및 filling 모드 모니터링

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [symbol_info_integer - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## 메서드 시그니처

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**요청 메시지:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**응답 메시지:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 입력

| 파라미터    | 타입                              | 설명                                      |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (required)                  | 심볼 이름                                 |
| `property`  | `SymbolInfoIntegerProperty` (enum) | 가져올 속성(DIGITS, SPREAD 등)           |
| `deadline`    | `datetime` (optional)             | gRPC 호출의 데드라인(UTC datetime)        |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트 |

---

## ⬆️ 출력

| 필드    | 타입    | Python 타입 | 설명                               |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | 속성의 정수 값                     |

**반환 값:** 메서드는 요청한 속성을 담은 `value` 필드를 가진 `SymbolInfoIntegerData` 객체를 반환합니다.

---

## 🧱 관련 enum(proto에서)

> **참고:** Python 코드에서는 market_info 모듈의 전체 enum 경로를 사용하세요.

### `SymbolInfoIntegerProperty`

`mt5-term-api-market-info.proto`에 정의됨.

### 심볼 상태 및 표시

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | 심볼 존재 플래그 |
| `SYMBOL_SELECT` | 7 | MarketWatch에서 선택된 심볼 |
| `SYMBOL_VISIBLE` | 8 | MarketWatch에 표시되는 심볼 |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | 구독 지연 |
| `SYMBOL_CUSTOM` | 3 | 커스텀 심볼 플래그 |
| `SYMBOL_BACKGROUND_COLOR` | 4 | 배경색 |
| `SYMBOL_CHART_MODE` | 5 | 차트 모드 |

### 분류

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | 섹터 |
| `SYMBOL_INDUSTRY` | 2 | 산업 |

### 시간 및 정밀도

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | 마지막 호가 시간 |
| `SYMBOL_TIME_MSC` | 16 | 밀리초 단위 마지막 호가 시간 |
| `SYMBOL_DIGITS` | 17 | 소수점 이하 자릿수 |
| `SYMBOL_START_TIME` | 23 | 심볼 시작 시간 |
| `SYMBOL_EXPIRATION_TIME` | 24 | 심볼 만료 시간 |

### Spread 및 Volume

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | points 단위 spread 값 |
| `SYMBOL_SPREAD_FLOAT` | 18 | 변동 spread 플래그 |
| `SYMBOL_VOLUME` | 12 | 마지막 체결 volume |
| `SYMBOL_VOLUMEHIGH` | 13 | 당일 최대 volume |
| `SYMBOL_VOLUMELOW` | 14 | 당일 최소 volume |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOM에 표시되는 최대 요청 수 |

### 세션 데이터

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | 현재 세션의 체결 수 |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | 매수 주문 수 |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | 매도 주문 수 |

### 트레이딩 속성

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | 계약 가격 계산 모드 |
| `SYMBOL_TRADE_MODE` | 22 | 심볼에 허용된 트레이딩 모드 |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | stops의 최소 거리 |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | 트레이딩 작업을 freeze하는 거리 |
| `SYMBOL_TRADE_EXEMODE` | 27 | 체결 실행 모드 |

### 주문 및 만료 모드

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | 허용된 만료 모드 플래그 |
| `SYMBOL_FILLING_MODE` | 32 | 허용된 filling 모드 플래그 |
| `SYMBOL_ORDER_MODE` | 33 | 허용된 주문 유형 플래그 |
| `SYMBOL_ORDER_GTC_MODE` | 34 | 대기 주문 GTC 모드 만료 |

### Swap 및 증거금

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | swap 계산 모델 |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | 3일치 swap을 부과하는 요일 |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | 더 큰 leg을 사용해 헤지 증거금 계산 |

### 옵션

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | 옵션 유형 |
| `SYMBOL_OPTION_RIGHT` | 36 | 옵션 권리(Call/Put) |

**Python에서의 사용:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 심볼 자릿수 가져오기
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"자릿수: {digits_data.value}")

# spread 확인
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 참고 및 팁

* **자동 재연결:** `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 타임아웃까지) 대기합니다.
* **값 접근:** 반환된 `SymbolInfoIntegerData` 객체에는 정수를 담은 `.value` 필드가 있습니다.
* **트레이딩 모드:** 모드 속성은 정수 플래그를 반환합니다 - 플래그 의미는 MT5 문서를 참조하세요.
* **타임스탬프:** TIME 및 TIME_MSC 속성은 Unix 타임스탬프(초 또는 밀리초)를 반환합니다.
* **Spread 단위:** `SYMBOL_SPREAD`는 spread를 pips가 아닌 points 단위로 반환합니다.
* **불리언 플래그:** `SYMBOL_EXIST`, `SYMBOL_SELECT`, `SYMBOL_VISIBLE` 같은 속성은 0 또는 1을 반환합니다.

---

## 🔗 사용 예제

### 1) 심볼 자릿수 및 spread 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 자릿수 가져오기(소수점 자리)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"자릿수: {result.value}")  # 출력: 자릿수: 5

# points 단위 spread 가져오기
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # 출력: Spread: 10 points
```

### 2) 심볼이 MarketWatch에서 선택되었는지 확인

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("심볼이 MarketWatch에 있음")
else:
    print("심볼이 MarketWatch에 없음")
```

### 3) trade mode 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# trade mode 이름에 매핑
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Trade mode: {mode_name} (값: {result.value})")
```

### 4) 마지막 호가 타임스탬프 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# 초 단위 타임스탬프 가져오기
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# datetime으로 변환
quote_time = datetime.utcfromtimestamp(result.value)
print(f"마지막 호가 시간: {quote_time}")

# 또는 밀리초 타임스탬프 가져오기
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"마지막 호가 시간(ms 정밀도): {quote_time_msc}")
```

### 5) 주문 전 stops 레벨 확인

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"최소 stops 레벨: {stops_level} points")
print(f"SL/TP는 현재 가격에서 최소 {stops_level} points 떨어져 있어야 함")
```

### 6) freeze 레벨 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze 레벨: {freeze_level} points")
    print(f"가격이 {freeze_level} points 이내일 때 주문을 수정할 수 없음")
else:
    print("freeze 레벨이 설정되지 않음")
```

### 7) 허용된 주문 유형 확인

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE는 비트필드
order_flags = result.value

# 특정 주문 유형 확인(예시 플래그 값)
if order_flags & 1:
    print("시장가 주문 허용됨")
if order_flags & 2:
    print("Limit 주문 허용됨")
if order_flags & 4:
    print("Stop 주문 허용됨")
if order_flags & 8:
    print("Stop Limit 주문 허용됨")
```

---

## 📚 함께 보기

* [symbol_info_double](./symbol_info_double.md) - double 속성 가져오기
* [symbol_info_string](./symbol_info_string.md) - 문자열 속성 가져오기
* [symbol_params_many](./symbol_params_many.md) - 모든 심볼 파라미터를 한 번에 가져오기
