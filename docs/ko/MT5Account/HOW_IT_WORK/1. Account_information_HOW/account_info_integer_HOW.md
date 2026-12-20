## account_info_integer — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `account_info_integer()`를 사용하여 **정수형 계좌 속성**을 가져오는 방법을 보여줍니다.

이 메서드는 MetaTrader에서 정수로 표현되는 값을 요청하는 데 사용됩니다. 거래 허용 여부, 레버리지 크기, 계좌 로그인, 거래 모드, 그 밖의 플래그나 파라미터 등이 여기에 해당합니다.

`account_info_double()`과 달리, 이 메서드는 항상 **정수(`int`)**를 반환합니다.

---

## 메서드 시그니처

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**핵심 포인트:**

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `property_id`는 계좌의 **어떤 정수형 속성**을 요청할지 지정합니다.
* `deadline`과 `cancellation_event`는 호출 실행 시간을 제어합니다.
* 결과는 일반적인 Python `int`로 반환됩니다.

---

## 🧩 코드 예제 — 트레이딩 전 계좌 사전 검증

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 확인: 계좌에서 거래가 허용되는지
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] 이 계좌에서는 거래가 비활성화되어 있습니다")
        return False

    # 확인: 레버리지가 올바르게 설정되어 있는지
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] 잘못된 레버리지 설정")
        return False

    print(f"[OK] 계좌가 거래 준비 완료 (레버리지: 1:{leverage})")
    return True
```

이 예제에서 `account_info_integer()`는 계좌의 트레이딩 준비 상태를 기본 검증하는 데 필요한 **플래그와 파라미터**의 소스로 사용됩니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 거래 허용 여부 확인

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

여기서는 하나의 정수형 계좌 속성, 즉 거래 허용 여부를 나타내는 플래그를 요청합니다.

* 이 메서드는 비동기 호출을 수행합니다.
* 반환 값은 정수(`int`)입니다.

실제로 이 값은 불리언 플래그로 사용됩니다.

* `0` — 거래 비활성화
* 0이 아닌 값 — 거래 허용

메서드 자체는 이 값을 **해석하지 않습니다** — 단지 숫자를 반환할 뿐입니다.

---

### 2️⃣ 애플리케이션 로직에서 값 사용

```python
if not trade_allowed:
    print("[ERROR] 이 계좌에서는 거래가 비활성화되어 있습니다")
    return False
```

이 단계에서 일반적인 사용자 로직이 시작됩니다.

* `account_info_integer()`에서 받은 값이 조건식에 사용됩니다.
* 거래가 비활성화되어 있으면 함수 실행이 종료됩니다.

이 결정은 완전히 **저수준 API의 책임 밖**입니다.

---

### 3️⃣ 레버리지 확인

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

여기서는 같은 메서드를 두 번째로 호출하지만, 다른 `property_id`를 사용합니다.

중요한 점:

* 각 호출은 **정확히 하나의 속성**을 요청합니다.
* 이 메서드는 값을 캐싱하지 않습니다.
* 각 값은 독립적으로 가져옵니다.

---

### 4️⃣ 검사 적용

```python
if leverage < 1:
    print("[ERROR] 잘못된 레버리지 설정")
    return False
```

받은 값은 직접 사용됩니다.

* 예상 임계값과 비교합니다.
* 값이 올바르지 않으면 실행이 중단됩니다.

앞선 경우와 마찬가지로:

* 메서드는 어떤 레버리지가 허용 가능한지 알지 못합니다.
* 값 해석은 호출하는 코드의 책임입니다.

---

## 요약

이 예제에서 `account_info_integer()`는 정수형 계좌 파라미터의 간단한 소스로 사용됩니다.

이 메서드는 서로 다른 `property_id`로 여러 번 호출되며, 모든 의사 결정 로직은 반환된 값 위에 구축됩니다.

이 접근 방식은 다음을 가능하게 합니다.

* 데이터 조회와 해석의 분리
* 저수준 API를 여러 전략에서 재사용
* 트레이딩 로직 동작의 명시적 제어
