# 계좌 double 속성 가져오기

> **Request:** 속성 식별자를 사용해 **MT5** 터미널에서 특정 double 타입 계좌 속성.

**API 정보:**

* **저수준 API:** `MT5Account.account_info_double(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.AccountInformation`
* **Proto 정의:** `AccountInfoDouble` (`mt5-term-api-account-information.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.AccountInformation`
* **메서드:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **저수준 클라이언트(생성됨):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** ID로 특정 double 타입 계좌 속성을 가져옵니다(잔고, equity, 증거금 등).
* **왜 필요한가.** 모든 데이터를 가져오지 않고 개별 계좌 지표를 얻습니다. 집중적인 확인에 유용합니다.
* **언제 사용하는가.** 여러 속성은 `account_summary()`를 사용하세요. 단일 속성 조회에는 이 메서드를 사용하세요.

---

## 🎯 목적

특정 숫자 계좌 속성을 조회할 때 사용합니다:

* 거래 전 계좌 잔고 확인
* 증거금 사용량 및 증거금 유지율 모니터링
* 여유 증거금 가용성 확인
* 미실현 손익 추적
* margin call 및 stop out 레벨 모니터링

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [account_info_double - 작동 방식](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## 메서드 시그니처

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**요청 메시지:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**응답 메시지:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 입력

| 파라미터      | 타입                              | 설명                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | 가져올 속성을 지정하는 속성 식별자                       |
| `deadline`    | `datetime` (optional)             | gRPC 호출의 데드라인(UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트                              |

**데드라인 옵션:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 데드라인 사용(권장)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. 취소 이벤트 사용
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# 나중에: cancel_event.set()

# 3. 데드라인 없음(설정된 경우 기본 타임아웃 사용)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ 출력

| 필드              | 타입      | Python 타입 | 설명                                             |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | 요청한 계좌 속성의 값                             |

**반환 값:** 메서드는 `float`를 직접 반환합니다(`AccountInfoDoubleData.requested_value`에서 추출).

---

## 🧱 관련 enum(proto에서)

> **💡 참고:** 표에는 가독성을 위해 단순화된 상수 이름이 표시됩니다.
> Python 코드에서는 전체 형식 또는 짧은 형식을 사용할 수 있습니다:
>
> **전체 형식:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **짧은 형식:** `account_info_pb2.ACCOUNT_BALANCE`
>
> 두 형식 모두 Python protobuf에서 유효합니다. 간결함을 위해 **짧은 형식**을 권장합니다.

### `AccountInfoDoublePropertyType`

`mt5-term-api-account-information.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | 예치 통화 기준 계좌 잔고 |
| `ACCOUNT_CREDIT` | 1 | 예치 통화 기준 계좌 크레딧 |
| `ACCOUNT_PROFIT` | 2 | 예치 통화 기준 계좌의 현재 수익 |
| `ACCOUNT_EQUITY` | 3 | 예치 통화 기준 계좌 equity |
| `ACCOUNT_MARGIN` | 4 | 예치 통화 기준 사용된 계좌 증거금 |
| `ACCOUNT_MARGIN_FREE` | 5 | 예치 통화 기준 계좌의 여유 증거금 |
| `ACCOUNT_MARGIN_LEVEL` | 6 | 백분율 기준 계좌 증거금 유지율 |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | margin call 레벨(% 또는 예치 통화) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | 증거금 stop out 레벨(% 또는 예치 통화) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | 초기 증거금(대기 주문용으로 예약됨) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | 유지 증거금(예약된 최소 equity) |
| `ACCOUNT_ASSETS` | 11 | 계좌의 현재 자산 |
| `ACCOUNT_LIABILITIES` | 12 | 계좌의 현재 부채 |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | 현재 차단된 수수료 금액 |

**Python에서의 사용:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 상수에 직접 접근
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# 또는 전체 enum 이름 사용
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드에는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 타임아웃까지) 대기합니다.
* **속성 타입:** margin call 및 stop out 레벨은 계좌 설정에 따라 백분율 또는 예치 통화로 표시될 수 있습니다.
* **스레드 안전성:** 모든 async 메서드는 여러 asyncio 작업에서 동시에 안전하게 호출할 수 있습니다.

---

## 🔗 사용 예제

### 1) 계좌 잔고 가져오기

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 계좌 인스턴스 생성
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # 먼저 연결
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # 데드라인 설정
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # 잔고 가져오기
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"계좌 잔고: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 현재 equity 가져오기

```python
async def get_equity(account: MT5Account) -> float:
    """현재 계좌 equity 가져오기"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# 사용:
equity = await get_equity(account)
print(f"현재 Equity: ${equity:.2f}")
```

### 3) 거래 전 증거금 유지율 확인

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    증거금 유지율이 최소 임계값을 초과하는지 확인합니다.

    인자:
        account: MT5Account 인스턴스
        min_level: 필요한 최소 증거금 유지율(%)

    반환:
        증거금 유지율이 충분하면 True

    예외:
        ValueError: 증거금 유지율이 최소값 미만이면
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"증거금 유지율: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"증거금 유지율 {margin_level:.2f}%가 최소값 {min_level:.2f}% 미만입니다"
        )

    return True

# 사용:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] 거래해도 안전함")
except ValueError as e:
    print(f"[ERROR] 거래할 수 없음: {e}")
```

### 4) 여유 증거금 가져오기

```python
async def get_free_margin(account: MT5Account) -> float:
    """사용 가능한 여유 증거금 가져오기"""
    # 데드라인 없음 - 기본 타임아웃 사용
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# 사용:
free_margin = await get_free_margin(account)
print(f"여유 증거금: ${free_margin:.2f}")
```

### 5) 미실현 손익 모니터링

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """N초마다 미실현 P/L 모니터링"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] 미실현 P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"오류: {e}")

        await asyncio.sleep(interval)

# 사용:
# await monitor_profit(account, interval=5.0)  # 5초마다 업데이트
```

### 6) 여러 속성을 순차적으로 확인

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """종합적인 증거금 정보 가져오기"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # 사용된 증거금 가져오기
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # 여유 증거금 가져오기
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # 증거금 유지율 가져오기
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# 사용:
info = await get_margin_info(account)
print(f"증거금 정보:")
print(f"  사용: ${info.used_margin:.2f}")
print(f"  여유: ${info.free_margin:.2f}")
print(f"  유지율: {info.margin_level:.2f}%")

# 참고: 더 나은 성능을 위해 account_summary()를 대신 사용하여
# 한 번의 호출로 모든 속성을 가져오세요
```

### 7) 취소 이벤트 사용

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """취소 지원과 함께 잔고 가져오기"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("작업이 취소됨")
        raise

# 사용:
cancel_event = asyncio.Event()

# 작업 시작
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# 1초 후 취소
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("사용자에 의해 취소됨")
```

---

## 🔧 일반 패턴

### 안전 거래 확인

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    계좌에 거래하기에 충분한 여유 증거금이 있는지 확인합니다.

    인자:
        account: MT5Account 인스턴스
        required_margin: 거래에 필요한 증거금

    반환:
        충분한 증거금이 있으면 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] 증거금 부족: ${required_margin:.2f} 필요, ${free_margin:.2f} 보유")
        return False

    print(f"[OK] 증거금 충분: ${free_margin:.2f} 사용 가능")
    return True
```

### 증거금 유지율 경고 시스템

```python
async def check_margin_warning(account: MT5Account):
    """증거금 유지율을 확인하고 너무 낮으면 경고합니다"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] 증거금 유지율 {level:.2f}% - stop out 임박!")
    elif level < 200:
        print(f"[WARNING] 증거금 유지율 {level:.2f}% - margin call 구간")
    elif level < 500:
        print(f"[CAUTION] 증거금 유지율 {level:.2f}% - 면밀히 모니터링")
    else:
        print(f"[OK] 증거금 유지율 {level:.2f}%")
```

### 계좌 상태 확인

```python
async def check_account_health(account: MT5Account):
    """종합적인 계좌 상태 확인"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 모든 핵심 지표 가져오기
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"계좌 상태 보고서:")
    print(f"  잔고: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  미실현 P/L: ${profit:+.2f}")
    print(f"  증거금 유지율: {margin_level:.2f}%")

    # 상태 점수
    if margin_level > 500 and equity >= balance:
        print("  상태: [HEALTHY]")
    elif margin_level > 200:
        print("  상태: [MODERATE]")
    else:
        print("  상태: [RISKY]")
```

---

## 📚 함께 보기

* [account_summary](./account_summary.md) - 한 번의 호출로 모든 계좌 속성 가져오기(권장)
* [account_info_integer](./account_info_integer.md) - 특정 정수 계좌 속성 가져오기
* [account_info_string](./account_info_string.md) - 특정 문자열 계좌 속성 가져오기
