## positions_total — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `positions_total()`을 사용하여 계좌의 **현재 미결제 포지션 개수**를 가져오고 지정한 목표값과 비교하는 방법을 보여줍니다.

이 시나리오는 리스크 관리와 트레이딩 상태 제어에서 전형적으로 쓰입니다.

* 최대 포지션 개수 제한
* 지정된 거래 수 유지
* 계좌 과부하 제어

이 메서드는 오로지 실제 상태의 소스로만 사용됩니다.

---

## 메서드 시그니처

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* 필터나 매개변수를 받지 않습니다.
* **미결제 포지션 개수만** 반환합니다.
* 검사나 비교를 수행하지 않습니다.

---

## 🧩 코드 예제 — 포지션 개수를 목표값과 비교하기

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] 목표와 정확히 일치: {current}개 포지션")
    elif difference > 0:
        print(f"[INFO] 목표보다 {abs(difference)}개 많음 ({current}/{target_positions})")
    else:
        print(f"[INFO] 목표보다 {abs(difference)}개 적음 ({current}/{target_positions})")

    return result
```

이 예제는 지정된 한도에 대한 트레이딩 상태의 응용 검사를 보여줍니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 현재 포지션 개수 가져오기

```python
data = await account.positions_total()
current = data.total_positions
```

이 단계에서는:

* 하나의 비동기 요청이 수행됩니다.
* 서버가 **미결제** 포지션 개수를 반환합니다.
* 추가 정보는 전송되지 않습니다.

이 메서드는 히스토리가 아니라 현재 상태를 반환합니다.

---

### 2️⃣ 목표값과 비교

```python
difference = current - target_positions
```

여기서 사용자 로직이 시작됩니다.

* 목표값으로부터의 편차를 계산합니다.
* 양수 값은 한도를 초과함을 의미합니다.
* 음수 값은 포지션이 부족함을 의미합니다.

---

### 3️⃣ 상태 구성

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

상태는 전적으로 사용자가 정의합니다.

* `exact` — 현재 개수가 목표와 일치
* `above` — 필요한 것보다 포지션이 많음
* `below` — 필요한 것보다 포지션이 적음

API는 결과를 해석하지 않습니다.

---

### 4️⃣ 결과에 반응하기

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

이 단계에서는:

* 의사 결정이 이루어집니다.
* 로깅이 수행됩니다.
* 필요하다면 여기에 트레이딩 로직(포지션 청산/개설)을 둘 수 있습니다.

---

### 5️⃣ 집계된 결과 반환

```python
return result
```

이 함수는 이미 해석된 상태를 담은 구조를 반환합니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`positions_total()`**:

* 미결제 포지션 개수만 반환합니다.
* "목표"나 "한도"가 무엇을 의미하는지 알지 못합니다.
* 의사 결정을 내리지 않습니다.

**사용자 코드**:

* 목표값을 설정합니다.
* 현재 상태를 목표와 비교합니다.
* 결과를 해석합니다.
* 이후 동작을 수행합니다.

---

## 요약

이 예제는 단순하지만 중요한 상태 제어 패턴을 보여줍니다.

> **현재 값 가져오기 → 목표와 비교 → 의사 결정**

`positions_total()` 메서드는 실제 계좌 상태를 제공하며, 모든 제어와 관리 로직은 사용자 측에서 구현됩니다.
