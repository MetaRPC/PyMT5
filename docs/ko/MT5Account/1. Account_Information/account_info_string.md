# 계좌 문자열 속성 가져오기

> **Request:** 속성 식별자를 사용해 **MT5** 터미널에서 특정 문자열 타입 계좌 속성.

**API 정보:**

* **저수준 API:** `MT5Account.account_info_string(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.AccountInformation`
* **Proto 정의:** `AccountInfoString` (`mt5-term-api-account-information.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.AccountInformation`
* **메서드:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **저수준 클라이언트(생성됨):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** ID로 특정 문자열 타입 계좌 속성을 가져옵니다(이름, 서버, 통화, 회사).
* **왜 필요한가.** 모든 데이터를 가져오지 않고 개별 계좌 텍스트 속성을 얻습니다. 로깅 및 구성에 유용합니다.
* **언제 사용하는가.** 여러 속성은 `account_summary()`를 사용하세요. 단일 속성 조회에는 이 메서드를 사용하세요.

---

## 🎯 목적

특정 문자열 계좌 속성을 조회할 때 사용합니다:

* 계좌 소유자 이름 가져오기
* 트레이딩 서버 이름 가져오기
* 계좌 통화 가져오기(USD, EUR 등)
* 브로커/회사 이름 가져오기
* 서버 연결 확인
* 계좌 세부 정보 로깅

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [account_info_string - 작동 방식](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 메서드 시그니처

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**요청 메시지:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**응답 메시지:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 입력

| 파라미터      | 타입                              | 설명                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | 가져올 속성을 지정하는 속성 식별자                      |
| `deadline`    | `datetime` (optional)             | gRPC 호출의 데드라인(UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트                             |

**데드라인 옵션:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 데드라인 사용(권장)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. 취소 이벤트 사용
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. 데드라인 없음(설정된 경우 기본 타임아웃 사용)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ 출력

| 필드              | 타입     | Python 타입 | 설명                                             |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | 요청한 계좌 속성의 값                            |

**반환 값:** 메서드는 `str`를 직접 반환합니다(`AccountInfoStringData.requested_value`에서 추출).

---

## 🧱 관련 enum(proto에서)

> **참고:** Python 코드에서는 타입 안전성과 명확성을 위해 전체 enum 클래스 경로를 사용해야 합니다:
>
> **권장:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **또한 유효:** `account_info_pb2.ACCOUNT_CURRENCY`(직접 접근)
>
> 더 나은 IDE 지원과 서로 다른 속성 타입 간의 혼동을 피하기 위해 **전체 형식**을 권장합니다.

### `AccountInfoStringPropertyType`

`mt5-term-api-account-information.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | 클라이언트 이름 |
| `ACCOUNT_SERVER` | 1 | 트레이드 서버 이름 |
| `ACCOUNT_CURRENCY` | 2 | 계좌 통화(USD, EUR 등) |
| `ACCOUNT_COMPANY` | 3 | 계좌를 관리하는 회사 이름 |

**Python에서의 사용:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 권장: 전체 enum 클래스 경로 사용
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# 또한 유효: 직접 접근(단, 덜 명확함)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 참고 및 팁

* **account_summary 권장:** 여러 속성의 경우, 여러 번의 왕복을 피하려면 `account_summary()`를 대신 사용하세요.
* **연결 필요:** 이 메서드를 사용하기 전에 `connect_by_host_port()` 또는 `connect_by_server_name()`를 호출해야 합니다.
* **통화 형식:** 통화는 3자리 코드(USD, EUR, GBP 등)로 반환됩니다.

---

## 🔗 사용 예제

### 1) 계좌 통화 가져오기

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

        # 통화 가져오기
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"계좌 통화: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 계좌 소유자 이름 가져오기

```python
async def get_account_name(account: MT5Account) -> str:
    """계좌 소유자 이름 가져오기"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# 사용:
name = await get_account_name(account)
print(f"계좌 이름: {name}")
```

### 3) 트레이딩 서버 이름 가져오기

```python
async def get_server_name(account: MT5Account) -> str:
    """트레이딩 서버 이름 가져오기"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# 사용:
server = await get_server_name(account)
print(f"트레이딩 서버: {server}")
```

### 4) 브로커 회사 이름 가져오기

```python
async def get_broker_name(account: MT5Account) -> str:
    """브로커/회사 이름 가져오기"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# 사용:
broker = await get_broker_name(account)
print(f"브로커: {broker}")
```

### 5) 계좌 세부 정보 로깅

```python
async def log_account_details(account: MT5Account):
    """모든 문자열 계좌 속성 기록"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # 모든 문자열 속성 가져오기
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # 세부 정보 기록
    print(f"=" * 50)
    print(f"계좌 세부 정보:")
    print(f"  소유자: {name}")
    print(f"  서버: {server}")
    print(f"  통화: {currency}")
    print(f"  브로커: {company}")
    print(f"=" * 50)

# 사용:
await log_account_details(account)
```

### 6) 서버 연결 확인

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    예상 서버에 연결되어 있는지 확인합니다.

    인자:
        account: MT5Account 인스턴스
        expected_server: 예상 서버 이름

    반환:
        올바른 서버에 연결되면 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] {server}에 연결됨, 예상 {expected_server}")
        return False

    print(f"[OK] 확인됨: {server}에 연결됨")
    return True

# 사용:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("잘못된 서버!")
```

### 7) 통화 기반 포맷팅

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    계좌 통화 기호로 잔고를 포맷합니다.

    인자:
        account: MT5Account 인스턴스
        balance: 잔고 금액

    반환:
        포맷된 잔고 문자열
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # 통화 코드를 기호에 매핑
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # 통화에 따라 포맷
    if currency == "JPY":
        # JPY는 소수점 자리를 사용하지 않음
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# 사용:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"잔고: {formatted}")  # 출력: 잔고: $10000.50
```

### 8) 세션 헤더 생성

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """로깅을 위한 종합적인 세션 정보 가져오기"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # 모든 문자열 속성 가져오기
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# 사용:
session = await get_session_info(account)
print(f"세션 시작: {session.timestamp}")
print(f"계좌: {session.account_name}")
print(f"브로커: {session.broker} ({session.server})")
print(f"통화: {session.currency}")
```

---

## 일반 패턴

### 계좌 식별

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    로깅을 위한 고유 계좌 식별자 생성.

    반환:
        식별자 문자열: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# 사용:
account_id = await get_account_identifier(account)
print(f"거래 주체: {account_id}")
# 출력: 거래 주체: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### 통화 검증기

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    계좌 통화가 허용 목록에 있는지 검증합니다.

    인자:
        account: MT5Account 인스턴스
        allowed_currencies: 허용되는 통화 코드 목록(예: ["USD", "EUR"])

    반환:
        통화가 허용되면 True
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] 통화 {currency}는 허용되지 않음. 허용: {allowed_currencies}")
        return False

    print(f"[OK] 통화 {currency}는 유효함")
    return True

# 사용:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("계좌 통화가 지원되지 않음")
```

### 서버 환경 검사기

```python
async def get_environment(account: MT5Account) -> str:
    """
    서버 이름을 기반으로 환경(production/demo)을 결정합니다.

    반환:
        "PRODUCTION", "DEMO" 또는 "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# 사용:
env = await get_environment(account)
print(f"환경: {env}")

if env == "PRODUCTION":
    print("[WARNING] PRODUCTION 서버에서 거래 중!")
```

---

## 📚 함께 보기

* [account_summary](./account_summary.md) - 한 번의 호출로 모든 계좌 속성 가져오기(권장)
* [account_info_double](./account_info_double.md) - 특정 double 계좌 속성 가져오기
* [account_info_integer](./account_info_integer.md) - 특정 정수 계좌 속성 가져오기
