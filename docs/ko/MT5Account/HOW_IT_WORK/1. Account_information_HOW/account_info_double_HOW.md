## account_info_double — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `account_info_double()`을 사용하여 **특정 숫자형 계좌 속성**을 가져오는 방법을 보여줍니다.

이 메서드는 부동소수점 숫자로 저장된 **계좌 값 하나만** 요청하도록 설계되었습니다(예: 잔고, equity, 증거금 유지율).

이 메서드는 **한 번의 요청**을 수행하고 **`float` 타입의 값 하나**를 반환합니다.

이 메서드는 어떤 집계나 검증, 트레이딩 로직도 수행하지 않습니다.

간단히 말해:

> 이 메서드는 그저 *"이 숫자형 계좌 속성을 달라"*라고 요청하고
> 그 결과를 일반적인 Python `float`로 반환할 뿐입니다.

---

## 메서드 시그니처

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**핵심 포인트:**

* 이 메서드는 **비동기**이며 반드시 `await`로 호출해야 합니다.
* `property_id`는 **어떤 계좌 속성**을 요청할지 지정합니다.
* `deadline`과 `cancellation_event`는 **호출 실행 시간**을 제어합니다.
* 반환 값은 **일반적인 Python `float`**입니다.

---

## 🧩 코드 예제 — 트레이딩 전 증거금 유지율 확인

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"증거금 유지율: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"증거금 유지율 {margin_level:.2f}%이(가) 최소값 {min_level:.2f}% 미만입니다"
        )

    return True
```

이 예제에서 `account_info_double()`은 거래를 개시하기 전 간단한 안전 검사를 위한 **구성 요소**로 사용됩니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 메서드 호출

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

이 줄은 하나의 숫자형 계좌 속성에 대한 **한 번의 요청**을 수행합니다.

* `ACCOUNT_MARGIN_LEVEL`은 **어떤 값을 가져올지** 지정합니다.
* 이 메서드는 터미널의 응답을 비동기적으로 기다립니다.
* 성공적으로 실행되면 `float`가 반환됩니다.

이 단계에서는:

* 어떤 검증도 수행되지 않습니다.
* 어떤 값 해석도 일어나지 않습니다.
* 숫자는 터미널이 제공한 그대로 반환됩니다.

---

### 2️⃣ 반환 값 다루기

```python
print(f"증거금 유지율: {margin_level:.2f}%")
```

반환 값은 **일반적인 Python 숫자**입니다.

* protobuf 객체가 아닙니다.
* 중첩 구조가 없습니다.
* 추가 데이터 파싱이 필요 없습니다.

이 값은 계산, 로그, 조건식에 즉시 사용할 수 있습니다.

---

### 3️⃣ 비즈니스 로직 적용

```python
if margin_level < min_level:
    raise ValueError(...)
```

숫자 값을 받은 후에는 **일반적인 사용자 애플리케이션 로직**이 시작됩니다.

이 예제에서는:

* `margin_level`은 `account_info_double()`에서 반환된 값입니다.
* `min_level`은 전략 로직이나 리스크 관리에서 정의한 임계값입니다.

코드는 단순히 두 숫자를 비교하고 결정을 내립니다.

* 증거금 유지율이 허용 범위 미만이면 — 실행이 중단됩니다.
* 조건이 충족되면 — 함수가 성공적으로 완료됩니다.

책임의 경계를 이해하는 것이 중요합니다.

* `account_info_double()`은 **숫자만 반환합니다**.
* 값의 비교, 해석, 반응은 **API의 일부가 아닙니다**.

이것이 바로 저수준 메서드를 사용하도록 의도된 방식입니다. 즉, 자신만의 전략 로직을 그 위에 쌓아 올리는 데이터 소스로 쓰는 것입니다.

---

## 이 메서드가 하는 일

* **숫자형 계좌 속성 하나**를 요청합니다.
* **한 번의 비동기 호출**을 수행합니다.
* **`float` 타입의 값 하나**를 반환합니다.

전형적인 사용 사례:

* 잔고 확인
* equity 모니터링
* 증거금 및 여유 증거금 제어
* 리스크 관리 조건


---

## 요약

* `account_info_double()`은 숫자형 계좌 속성을 위한 **저수준 getter**입니다.
* 호출당 **정확히 하나의 속성**을 가져옵니다.
* 이 메서드는 바로 사용할 수 있는 **깔끔한 Python `float`**를 반환합니다.
* 모든 의사 결정 로직은 호출하는 코드 측에 남습니다.
