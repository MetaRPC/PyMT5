# 계좌 정수 속성 가져오기

> **Request:** 속성 식별자를 사용해 **MT5** 터미널에서 특정 정수 타입 계좌 속성.

**API 정보:**

* **저수준 API:** `MT5Account.account_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.AccountInformation`
* **Proto 정의:** `AccountInfoInteger` (`mt5-term-api-account-information.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.AccountInformation`
* **메서드:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **저수준 클라이언트(생성됨):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** ID로 특정 정수 타입 계좌 속성을 가져옵니다(login, 레버리지, trade mode 등).
* **왜 필요한가.** 모든 데이터를 가져오지 않고 개별 계좌 설정을 얻습니다. 구성 확인에 유용합니다.
* **언제 사용하는가.** 여러 속성은 `account_summary()`를 사용하세요. 단일 속성 조회에는 이 메서드를 사용하세요.

---

## 🎯 목적

특정 정수 계좌 속성을 조회할 때 사용합니다:

* 계좌 login 번호 가져오기
* 계좌 레버리지 확인
* 트레이딩 권한 확인(trade allowed, expert allowed)
* 계좌 trade mode 확인(demo/real/contest)
* 최대 대기 주문 한도 가져오기
* 증거금 계산 모드 확인
* FIFO close 및 hedge 설정 확인

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [account_info_integer - 작동 방식](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## 메서드 시그니처

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**요청 메시지:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**응답 메시지:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 입력

| 파라미터      | 타입                              | 설명                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | 가져올 속성을 지정하는 속성 식별자                      |
| `deadline`    | `datetime` (optional)             | gRPC 호출의 데드라인(UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트                             |

**데드라인 옵션:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 데드라인 사용(권장)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. 취소 이벤트 사용
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. 데드라인 없음(설정된 경우 기본 타임아웃 사용)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ 출력

| 필드              | 타입    | Python 타입 | 설명                                             |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | 요청한 계좌 속성의 값                            |

**반환 값:** 메서드는 `int`를 직접 반환합니다(`AccountInfoIntegerData.requested_value`에서 추출).

---

## 🧱 관련 enum(proto에서)

> **참고:** 표에는 가독성을 위해 단순화된 상수 이름이 표시됩니다.
> Python 코드에서는 전체 형식 또는 짧은 형식을 사용할 수 있습니다:
>
> **전체 형식:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **짧은 형식:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> 두 형식 모두 Python protobuf에서 유효합니다. 간결함을 위해 **짧은 형식**을 권장합니다.

### `AccountInfoIntegerPropertyType`

`mt5-term-api-account-information.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | 계좌 번호 |
| `ACCOUNT_TRADE_MODE` | 1 | 계좌 trade mode(demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | 계좌 레버리지 |
| `ACCOUNT_LIMIT_ORDERS` | 3 | 허용되는 최대 활성 대기 주문 수 |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | 허용되는 최소 증거금 설정 모드 |
| `ACCOUNT_TRADE_ALLOWED` | 5 | 현재 계좌의 트레이딩 허용 여부 |
| `ACCOUNT_TRADE_EXPERT` | 6 | Expert Advisor의 트레이딩 허용 여부 |
| `ACCOUNT_MARGIN_MODE` | 7 | 증거금 계산 모드 |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | 계좌 통화의 소수점 이하 자릿수 |
| `ACCOUNT_FIFO_CLOSE` | 9 | 포지션이 FIFO 규칙으로만 청산될 수 있음을 나타내는 플래그 |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | 헤징 허용됨 |

**Python에서의 사용:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 상수에 직접 접근
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# 또는 전체 enum 이름 사용
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드에는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 타임아웃까지) 대기합니다.
* **account_summary 권장:** 여러 속성의 경우, 여러 번의 왕복을 피하려면 `account_summary()`를 대신 사용하세요.
* **연결 필요:** 이 메서드를 사용하기 전에 `connect_by_host_port()` 또는 `connect_by_server_name()`를 호출해야 합니다.
* **불리언 값:** `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` 같은 속성은 1(true) 또는 0(false)을 반환합니다.
* **스레드 안전성:** 모든 async 메서드는 여러 asyncio 작업에서 동시에 안전하게 호출할 수 있습니다.
* **UUID 처리:** 터미널 인스턴스 UUID는 제공되지 않으면 서버가 자동 생성합니다. 
  명시적으로 제어하려면(예: 스트리밍 시나리오) 생성자에 `id_=uuid4()`를 전달하세요.

---

## 🔗 사용 예제

### 1) 계좌 레버리지 가져오기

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

        # 레버리지 가져오기
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"계좌 레버리지: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 계좌 login 번호 가져오기

```python
async def get_account_login(account: MT5Account) -> int:
    """계좌 login 번호 가져오기"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# 사용:
login = await get_account_login(account)
print(f"계좌 Login: {login}")
```

### 3) 트레이딩 허용 여부 확인

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    이 계좌에서 트레이딩이 허용되는지 확인합니다.

    반환:
        트레이딩이 허용되면 True, 아니면 False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # 1(true) 또는 0(false) 반환
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] 트레이딩이 허용됨")
    else:
        print("[ERROR] 트레이딩이 비활성화됨")

    return is_allowed

# 사용:
if await is_trading_allowed(account):
    # 주문 넣기
    pass
else:
    print("이 계좌에서는 거래할 수 없음")
```

### 4) Expert Advisor 권한 확인

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Expert Advisor가 트레이딩할 수 있는지 확인합니다"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# 사용:
if await is_ea_allowed(account):
    print("[OK] Expert Advisor가 트레이딩할 수 있음")
else:
    print("[ERROR] Expert Advisor가 비활성화됨")
```

### 5) 최대 대기 주문 한도 가져오기

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """허용되는 최대 대기 주문 수 가져오기"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# 사용:
max_orders = await get_max_pending_orders(account)
print(f"최대 대기 주문: {max_orders}")

if max_orders == 0:
    print("[WARNING] 대기 주문에 제한 없음(또는 무제한)")
```

### 6) 계좌 유형 확인(demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    계좌 trade mode를 가져옵니다.

    반환:
        "DEMO", "CONTEST" 또는 "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # 읽기 쉬운 이름에 매핑
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"계좌 유형: {mode_name}")

    return mode_name

# 사용:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] demo 계좌에서 실행 중")
elif account_type == "REAL":
    print("[CRITICAL] real 계좌에서 실행 중 - 주의하세요!")
```

### 7) hedging 설정 확인

```python
async def check_hedging_settings(account: MT5Account):
    """hedging 및 FIFO close가 활성화되어 있는지 확인합니다"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # hedging 허용 여부 확인
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # FIFO close 규칙 확인
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedging 설정:")
    print(f"  Hedging 허용: {'예' if hedge_allowed else '아니오'}")
    print(f"  FIFO close: {'활성화' if fifo_close else '비활성화'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# 사용:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] 같은 심볼에서 반대 포지션을 열 수 있음")
else:
    print("[INFO] hedge 불가 - netting 모드만 가능")
```

---

## 일반 패턴

### 사전 거래 검증

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    계좌가 거래 준비가 되었는지 검증합니다.

    반환:
        계좌가 거래 준비가 되면 True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 트레이딩 허용 여부 확인
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] 이 계좌에서는 트레이딩이 비활성화됨")
        return False

    # 레버리지가 적절한지 확인
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] 잘못된 레버리지 설정")
        return False

    print(f"[OK] 계좌가 거래 준비됨(레버리지: 1:{leverage})")
    return True
```

### 계좌 유형 검사기

```python
async def require_demo_account(account: MT5Account):
    """demo 계좌에서 실행 중인지 확인합니다(안전 점검)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] 이 스크립트는 DEMO 계좌가 필요합니다! 현재 모드: {trade_mode}"
        )

    print("[OK] 확인됨: DEMO 계좌에서 실행 중")
```

---

## 📚 함께 보기

* [account_summary](./account_summary.md) - 한 번의 호출로 모든 계좌 속성 가져오기(권장)
* [account_info_double](./account_info_double.md) - 특정 double 계좌 속성 가져오기
* [account_info_string](./account_info_string.md) - 특정 문자열 계좌 속성 가져오기
