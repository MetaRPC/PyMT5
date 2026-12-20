# MT5 반환 코드 (RetCode) 레퍼런스 - Python

## 🛡️ RetCode란?

**RetCode**(Return Code)는 MT5 터미널이 트레이딩 작업을 실행한 후 반환하는 상태 코드입니다. 이 코드는 성공 또는 실패 사유를 나타냅니다.

RetCode는 **트레이딩 메서드에서만 나타납니다**. 트레이딩 작업만 브로커를 거치며 여러 이유(증거금 부족, 잘못된 가격, 시장 종료 등)로 거부될 수 있기 때문입니다.

### 간단한 예: 올바른 RetCode 처리

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# 주문 전송
result = await service.place_order(request)

# ✅ 항상 returned_code를 명시적으로 확인
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ 거래 성공! 주문 #{result.order}")
else:
    print(f"✗ 거래 실패: {get_retcode_message(result.returned_code)}")
    # 예: "Insufficient funds" (10019) 또는 "Market closed" (10018)
```

**핵심:** 예외 없음 = API 동작함, 하지만 **거래 성공** 여부를 알려면 **RetCode를 확인**하세요.

---

## RetCode 출처

RetCode는 공식 MetaQuotes 문서에 정의된 **표준 MQL5 코드**입니다:

**MQL5 문서**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

이 코드들은:

- **모든 언어에서 통일됨** (C#, Python, Java, Node.js, Go, PHP)
- **MT5 터미널과 통일됨** - 트레이딩 서버에서 직접 반환
- **protobuf에 정의됨** - 트레이딩 결과 구조에서 `uint32` 필드 `returned_code`로 반환
- **Python 상수로 제공됨** - `package/MetaRpcMT5/helpers/errors.py`에 정의

---

## 📥 API에서 RetCode는 어디에 사용되나?

RetCode는 포지션이나 주문을 수정하는 **모든 트레이딩 작업**에서 반환됩니다:

### 1. OrderSend (주문 개설)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Sugar API 사용
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] 주문 개설됨: #{ticket}")
except ApiError as e:
    # RetCode가 있는 트레이드 오류인지 확인
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"설명: {e.mql_error_trade_description()}")

# Service API 사용 (중간 레벨)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] 주문 개설됨! 티켓: {result.order}")
else:
    print(f"[X] 주문 실패: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (SL/TP 수정)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Sugar API 사용
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP가 성공적으로 수정됨")
except ApiError as e:
    print(f"[X] 수정 실패: {e.mql_error_trade_description()}")

# Service API 사용
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP가 성공적으로 수정됨")
else:
    print(f"[X] 수정 실패: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (포지션 청산)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Sugar API 사용
try:
    await sugar.close_position(ticket)
    print("[OK] 포지션 청산됨")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] 포지션이 이미 청산됨")
    else:
        print(f"[X] 청산 실패: {e}")

# Service API 사용
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] 포지션 청산됨")
```

---

## 👁️ 왜 RetCode는 트레이딩 메서드에만 있나?

**정보성 메서드**(가격, 심볼, 잔고 조회)는 **RetCode를 반환하지 않습니다**. 이유는:

- 브로커를 거치지 않음
- "거부"될 수 없음 - 데이터가 존재하거나 gRPC 오류가 발생
- 로컬 터미널 데이터로 동작

**트레이딩 메서드**는 RetCode를 반환합니다. 이유는:

- 요청이 트레이딩 서버를 통해 브로커로 전송됨
- 브로커가 검증: 증거금, 심볼 규칙, 트레이딩 시간, 한도
- 브로커가 수십 가지 이유로 요청을 거부할 수 있음
- 각 이유는 고유한 코드를 가짐

---

## 전체 RetCode 목록

### 성공 코드

| 코드 | Python 상수 | 설명 | 반환 시점 |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **요청 성공적으로 완료** | 시장가 주문 개설/청산 |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **부분 체결** | 볼륨의 일부만 체결됨 |
| **10008** | `TRADE_RETCODE_PLACED` | **대기 주문 배치됨** | Limit/Stop 주문 배치됨 |

### Requote 코드 (재시도 권장)

| 코드 | Python 상수 | 설명 | 조치 |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | 가격 변경됨, 요청 재시도 |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **가격 변경됨** | requote와 유사, 재시도 |

**헬퍼 함수:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # 업데이트된 가격으로 재시도
    pass
```

### ⚠️ 요청 검증 오류

| 코드 | Python 상수 | 설명 | 흔한 원인 |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **잘못된 요청** | 잘못된 파라미터 |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **잘못된 볼륨** | Volume < MinVolume 또는 > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **잘못된 가격** | 가격이 심볼 규칙과 맞지 않음 |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **잘못된 stops** | SL/TP가 가격에 너무 가까움 (StopLevel 확인) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **잘못된 만료** | 만료 시간이 잘못됨 |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **잘못된 주문 체결 유형** | 체결 유형이 허용되지 않음 |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **잘못된 주문 유형** | 심볼에 대해 금지된 주문 유형 |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **잘못된 청산 볼륨** | 청산 볼륨이 포지션 볼륨을 초과 |

### 🚫 트레이딩 제한

| 코드 | Python 상수 | 설명 | 사유 |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **트레이딩 비활성화** | 심볼에 대해 트레이딩 비활성화됨 |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **시장 종료** | 트레이딩 시간 외 |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **서버가 자동매매 비활성화** | 서버가 자동매매를 비활성화함 |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **클라이언트가 자동매매 비활성화** | 터미널이 자동매매를 비활성화함 |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **실계좌 전용** | 데모에서 사용 불가 |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **롱 포지션만 허용** | 숏 포지션 금지 |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **숏 포지션만 허용** | 롱 포지션 금지 |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **포지션 청산만 허용** | 새 포지션 개설 금지 |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **FIFO 규칙으로만 포지션 청산** | FIFO 규칙 적용됨 |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **반대 포지션 금지** | 헤징 비활성화됨 |

### 💰 리소스 한도

| 코드 | Python 상수 | 설명 | 해결 방법 |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **자금 부족** | 여유 증거금 확인 |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **대기 주문 한도** | 일부 대기 주문 청산 |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **볼륨 한도** | 포지션 볼륨 축소 |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **포지션 한도** | 일부 포지션 청산 |

### 🔄 기술적 문제 (재시도 가능)

| 코드 | Python 상수 | 설명 | 재시도 가능 |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **처리 오류** | 아니오 |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **요청 타임아웃** | 예 |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **호가 없음** | 예 |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **속도 제한** | 예 (지연 후) |
| **10028** | `TRADE_RETCODE_LOCKED` | **처리를 위해 요청 잠김** | 예 |
| **10029** | `TRADE_RETCODE_FROZEN` | **주문 또는 포지션 동결됨** | 예 |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **연결 없음** | 예 |

**헬퍼 함수:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # 지수 백오프로 재시도 안전
    await asyncio.sleep(2)
    # 작업 재시도...
```

### 상태 관리

| 코드 | Python 상수 | 설명 | 의미 |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **주문 상태 변경됨** | 주문이 이미 수정/청산됨 |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **변경 없음** | 새 파라미터 = 현재 파라미터 |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **포지션 청산됨** | 포지션이 존재하지 않음 |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **청산 주문 존재** | 포지션 볼륨보다 많이 청산 불가 |

### ❌ 거부 코드

| 코드 | Python 상수 | 설명 | 사유 |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **요청 거부됨** | 브로커가 거부함 |
| **10007** | `TRADE_RETCODE_CANCEL` | **요청 취소됨** | 트레이더가 취소함 |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **대기 주문 활성화 거부됨** | 활성화가 거부되고 취소됨 |

---

## 중앙 집중식 오류 핸들러 (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5는 RetCode 작업을 단순화하는 중앙 집중식 오류 처리 모듈을 제공합니다.**

반환 코드를 수동으로 확인하고 직접 오류 메시지를 작성하는 대신, `package/MetaRpcMT5/helpers/errors.py`의 내장 헬퍼 함수를 사용할 수 있습니다:

### 내부 구성

이 모듈에는 다음이 들어 있습니다:

- **모든 RetCode 상수** (예: `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- 반환 코드를 확인하는 **헬퍼 함수** (`is_retcode_success`, `is_retcode_requote` 등)

- 모든 RetCode에 대한 **사람이 읽을 수 있는 오류 메시지**

- 일반적인 시나리오를 위한 **미리 구축된 오류 처리 로직**

### 왜 사용하나?

✅ **매직 넘버 없음** - `10009`, `10019` 대신 이름 있는 상수 사용

✅ **자동 오류 설명** - 모든 RetCode에 대해 사람이 읽을 수 있는 메시지 획득

✅ **스마트 분류** - requote, 재시도 가능 오류 등을 쉽게 식별

✅ **일관된 오류 처리** - 프로젝트 전체에서 동일한 로직 사용

### 언제 RetCode를 명시적으로 확인하나

**매우 중요:** 모든 트레이딩 작업 후 `returned_code`를 **반드시 명시적으로 확인**해야 합니다:

```python
# ❌ 잘못됨 - 예외만 잡는 것으로는 충분하지 않음!
try:
    result = await service.place_order(request)
    print(f"주문 배치됨: {result.order}")  # ← 이것은 성공을 의미하지 않음!
except ApiError as e:
    print(f"오류: {e}")

# ✅ 올바름 - 항상 returned_code 확인
try:
    result = await service.place_order(request)

    # RetCode를 반드시 명시적으로 확인
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ 주문 배치됨: {result.order}")
    else:
        print(f"✗ 주문 실패: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API 오류: {e}")
```

**왜?** 왜냐하면:

- 예외가 없다는 것은 **API 호출이 성공했음**을 의미 (연결 OK, 터미널 응답함)

- 하지만 **거래가 성공했다는** 의미는 **아님** (브로커가 거부했을 수 있음)

- **실제 거래 결과**를 알려면 `returned_code`를 확인해야 함

---

## Python 헬퍼 함수

`package/MetaRpcMT5/helpers/errors.py` 모듈은 RetCode 작업을 위한 헬퍼 함수를 제공합니다:

### is_retcode_success()

RetCode가 성공적인 거래 실행을 나타내는지 확인합니다.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# 사용
if is_retcode_success(result.returned_code):
    print("거래 성공!")

# retcode == 10009 (TRADE_RETCODE_DONE)에 대해서만 True 반환
```

### is_retcode_requote()

RetCode가 가격 변경(requote)을 나타내는지 확인 - 즉시 재시도해도 안전.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# 사용
if is_retcode_requote(result.returned_code):
    print("가격 변경됨, 재시도 중...")
    # 업데이트된 가격으로 재시도

# 10004 또는 10020에 대해 True 반환
```

### is_retcode_retryable()

RetCode가 일시적 오류를 나타내는지 확인 - 지연 후 재시도해도 안전.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# 사용
if is_retcode_retryable(result.returned_code):
    # 이 오류들은 일시적이므로 지연 후 재시도
    await asyncio.sleep(2)
    # 작업 재시도

# 다음에 대해 True 반환: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

모든 RetCode에 대해 사람이 읽을 수 있는 설명을 반환합니다.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# 사용
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"오류: {get_retcode_message(result.returned_code)}")

# 모든 RetCode에 대해 사람이 읽을 수 있는 설명 반환
```

### check_retcode()

힌트와 함께 형식화된 메시지를 출력하고 성공 시 `True`를 반환합니다.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# 사용
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"주문 티켓: {result.order}")

# 형식화된 메시지와 일반적인 오류에 대한 유용한 힌트 출력
```

---

## 사용 예제

### 예제 1: RetCode 확인을 포함한 기본 주문 배치

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # MT5Account 인스턴스 생성
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # MT5 서버에 연결
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # service와 sugar 생성
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # 매수 시장가 주문 배치
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # 시장가 주문
        )

        result = await service.place_order(request)

        # RetCode 확인
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] 주문이 성공적으로 개설됨!")
            print(f"   티켓: #{result.order}")
            print(f"   볼륨: {result.volume:.2f} lots")
            print(f"   가격: {result.price:.5f}")
        else:
            print(f"[X] 주문 실패!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   설명: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### 예제 2: 일반적인 오류 처리 (if/elif 문)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] 주문 #{ticket} 개설됨")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] 자금 부족!")
        print("   해결: 볼륨을 줄이거나 증거금 추가")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] 시장 종료")
        print("   해결: 트레이딩 시간에 시도")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP가 시장 가격에 너무 가까움")
        print("   해결: 거리 늘리기 (StopLevel 확인)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] 잘못된 볼륨")
        # 심볼 한도 가져오기
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] 가격 변경됨, 재시도 중...")
        await asyncio.sleep(0.1)
        # 주문 재시도

    else:
        print(f"[X] 오류: {e.mql_error_trade_description()}")
```

### 예제 3: 일시적 오류를 위한 재시도 로직

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """자동 재시도 로직으로 주문을 배치합니다."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # 성공
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - 즉시 재시도
            if is_retcode_requote(retcode):
                print(f"{attempt}번째 시도에서 Requote, 재시도 중...")
                await asyncio.sleep(0.1)
                continue

            # 재시도 가능 오류 - 지수 백오프
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1초, 2초, 3초
                print(f"{attempt}번째 시도에서 일시적 오류, "
                      f"{wait_time}초 대기 중...")
                await asyncio.sleep(wait_time)
                continue

            # 영구 오류 - 재시도 중단
            raise RuntimeError(
                f"영구 오류: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # 기타 오류 (네트워크 등)
            raise

    raise RuntimeError(f"{max_retries}번 시도 후 실패")

# 사용
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"주문 배치됨: #{ticket}")
except Exception as e:
    print(f"주문 배치 실패: {e}")
```

### 예제 4: check_retcode() 사용

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode는 형식화된 메시지를 출력하고 성공 시 True를 반환
if check_retcode(result.returned_code, "Order placement"):
    print(f"주문 티켓: {result.order}")

# 성공 시 출력:
#   [OK] Order placement successful (RetCode: 10009)

# 실패 시 출력 (예: 시장 종료):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### 예제 5: 검증을 포함한 SL/TP 수정

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP가 성공적으로 업데이트됨")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] 새 SL/TP가 현재와 동일 - 조치 없음")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] SL/TP 또는 수동으로 포지션이 이미 청산됨")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] 잘못된 SL/TP 거리")
        # 심볼 stop level 가져오기
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   최소 거리: {symbol_info.spread} points")

    else:
        print(f"[X] 수정 실패: {get_retcode_message(retcode)}")
```

---

## 모범 사례

### 해야 할 것:

1. 트레이딩 작업 후 **항상 returned_code를 확인**
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # 성공
       pass
   ```

2. 더 깔끔한 코드를 위해 **헬퍼 함수 사용**
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **requote 재시도** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # 업데이트된 가격으로 재시도
       pass
   ```

4. 10019를 피하기 위해 **트레이딩 전 증거금 확인**
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("증거금 부족!")
   ```

### ❌ 하지 말아야 할 것:

1. **returned_code를 무시하지 마세요** - 예외만 잡는 것으로는 충분하지 않음!
   ```python
   # ❌ 잘못됨 - 위험! 성공처럼 보이지만 거래가 실패했을 수 있음!
   try:
       result = await service.place_order(request)
       print(f"주문: {result.order}")  # ← 안 됨! 거래 실패 시 0일 수 있음
       # RetCode 확인 누락 = 조용한 실패!
   except ApiError:
       pass

   # ✅ 올바름 - 항상 returned_code 확인
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # 이제 거래 성공을 확실히 앎
           print(f"주문: {result.order}")
       else:
           # 거래 실패 - 오류 처리
           print(f"실패: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # API/연결 오류 처리
       print(f"API 오류: {e}")
   ```

2. **매직 넘버를 사용하지 마세요** - 상수 사용
   ```python
   # 잘못됨:
   if retcode == 10009: ...

   # 올바름:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **영구 오류를 재시도하지 마세요** (증거금 부족, 시장 종료)
   ```python
   # 확인하려면 is_retcode_retryable() 사용
   if is_retcode_retryable(retcode):
       # 재시도 안전
       pass
   ```

4. **예외 없음 = 성공이라고 가정하지 마세요**
   ```python
   # 예외와 RetCode 둘 다 확인해야 함
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # 오류 처리
       pass
   ```

---

## ℹ️ 빠른 참조 표

| 범주 | RetCode | 조치 |
|----------|----------|--------|
| **성공** | 10008, 10009, 10010 | 정상 진행 |
| **Requote** | 10004, 10020 | 즉시 재시도 |
| **일시적** | 10012, 10021, 10024, 10028, 10029, 10031 | 지연 후 재시도 |
| **검증** | 10013-10016, 10022, 10030, 10035, 10038 | 파라미터 수정 |
| **제한** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | 트레이딩 조건 확인 |
| **한도** | 10019, 10033, 10034, 10040 | 볼륨/포지션 축소 |
| **상태** | 10023, 10025, 10036, 10039 | 현재 상태 확인 |
| **거부** | 10006, 10007, 10041 | 요청 확인 |
| **기술적** | 10011 | 지원팀 문의 |

---

## 상수 레퍼런스

모든 RetCode 상수는 `package/MetaRpcMT5/helpers/errors.py`에 정의되어 있습니다:

```python
# 성공 코드
TRADE_RETCODE_SUCCESS = 0           # 성공 (일반, 거의 안 쓰임 - DONE 권장)
TRADE_RETCODE_DONE = 10009          # 요청 성공적으로 완료
TRADE_RETCODE_DONE_PARTIAL = 10010  # 요청의 일부만 완료됨
TRADE_RETCODE_PLACED = 10008        # 주문 배치됨 (대기 주문 활성화됨)

# Requote 코드
TRADE_RETCODE_REQUOTE = 10004       # Requote (가격 변경됨, 재시도 필요)
TRADE_RETCODE_PRICE_CHANGED = 10020 # 가격 변경됨 (requote와 동일)

# 요청 거부 코드
TRADE_RETCODE_REJECT = 10006        # 서버가 요청 거부함
TRADE_RETCODE_CANCEL = 10007        # 트레이더가 요청 취소함
TRADE_RETCODE_INVALID_REQUEST = 10013       # 잘못된 요청
TRADE_RETCODE_INVALID_VOLUME = 10014        # 요청의 잘못된 볼륨
TRADE_RETCODE_INVALID_PRICE = 10015         # 요청의 잘못된 가격
TRADE_RETCODE_INVALID_STOPS = 10016         # 잘못된 stops (SL/TP가 가격에 너무 가까움)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # 잘못된 주문 만료 날짜
TRADE_RETCODE_INVALID_FILL = 10030          # 잘못된 주문 체결 유형
TRADE_RETCODE_INVALID_ORDER = 10035         # 잘못되거나 금지된 주문 유형
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # 잘못된 청산 볼륨

# 하위 호환성 별칭
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# 트레이딩 제한 코드
TRADE_RETCODE_TRADE_DISABLED = 10017    # 트레이딩 비활성화됨
TRADE_RETCODE_MARKET_CLOSED = 10018     # 시장 종료됨
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # 서버가 자동매매 비활성화
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # 클라이언트 터미널이 자동매매 비활성화
TRADE_RETCODE_ONLY_REAL = 10032         # 실계좌에서만 작업 허용
TRADE_RETCODE_LONG_ONLY = 10042         # 롱 포지션만 허용
TRADE_RETCODE_SHORT_ONLY = 10043        # 숏 포지션만 허용
TRADE_RETCODE_CLOSE_ONLY = 10044        # 포지션 청산 작업만 허용
TRADE_RETCODE_FIFO_CLOSE = 10045        # FIFO 규칙으로만 포지션 청산
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # 반대 포지션 금지 (헤징 비활성화)

# 리소스 한도 코드
TRADE_RETCODE_NO_MONEY = 10019          # 자금 부족 (증거금 부족)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # 대기 주문 수가 한도에 도달
TRADE_RETCODE_LIMIT_VOLUME = 10034      # 주문 및 포지션 볼륨이 한도에 도달
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # 열린 포지션 수가 한도에 도달

# 기술적 문제 코드
TRADE_RETCODE_ERROR = 10011             # 요청 처리 오류
TRADE_RETCODE_TIMEOUT = 10012           # 타임아웃으로 요청 취소됨
TRADE_RETCODE_NO_QUOTES = 10021         # 요청을 처리할 호가 없음
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # 너무 잦은 요청
TRADE_RETCODE_LOCKED = 10028            # 처리를 위해 요청 잠김
TRADE_RETCODE_FROZEN = 10029            # 주문 또는 포지션 동결됨
TRADE_RETCODE_NO_CONNECTION = 10031     # 트레이드 서버와 연결 없음

# 하위 호환성 별칭
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# 상태 관리 코드
TRADE_RETCODE_ORDER_CHANGED = 10023     # 요청 중 주문 상태 변경됨
TRADE_RETCODE_NO_CHANGES = 10025        # 요청에 변경 없음
TRADE_RETCODE_POSITION_CLOSED = 10036   # 지정된 ID의 포지션이 이미 청산됨
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # 포지션에 대한 청산 주문이 이미 존재
TRADE_RETCODE_REJECT_CANCEL = 10041     # 대기 주문 활성화 거부 및 취소됨
```


## 알 수 없는 거래 결과 (전송 실패)

트레이드 호출 — `order_send`, `order_modify`, `order_close` — 은 **요청이 이미 터미널에 도달했을 수 있는 시점 이후에** **전송** 수준(gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` 또는 `INTERNAL`)에서 실패할 수 있습니다. 재전송하면 **중복** 거래가 배치될 수 있으므로, SDK는 이를 자동으로 재시도하지 **않고** — 대신 `TradeOutcomeUnknownError`를 발생시킵니다. 트레이드가 아닌(읽기 전용) 호출은 여전히 투명하게 재시도/재연결됩니다.

`TradeOutcomeUnknownError`는 동시에 `ApiError`(그 `error_code`는 `"TRADE_OUTCOME_UNKNOWN"`)이자 `grpc.aio.AioRpcError`이며, 그 `code()` / `details()`가 원래의 전송 상태를 담고 있어 `except ApiError`와 `except grpc.RpcError` 둘 다로 잡힙니다. 그 `operation` 속성은 실패한 호출을 가리킵니다.

**무턱대고 재전송하지 마세요.** 주문이 실행되었을 수도, 아닐 수도 있습니다. 먼저 실제 상태(`order_history`, `opened_orders`)와 대조하고, 거래가 실행되지 않았음을 확인한 경우에만 재전송하세요.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # 요청이 터미널에 도달했을 수 있는 시점 이후에 전송 실패 - 재전송하지 마세요.
    # 재시도 전에 order_history / opened_orders와 대조하세요.
    print(f"{e.operation}의 알 수 없는 결과: {e.code()} {e.details()}")
```
