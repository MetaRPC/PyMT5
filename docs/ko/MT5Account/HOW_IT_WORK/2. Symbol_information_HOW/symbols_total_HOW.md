## symbols_total — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbols_total()`을 사용하여 **트레이딩 심볼 개수**를 가져오고 이를 바탕으로 Market Watch 사용률을 계산하는 방법을 보여줍니다.

`symbols_total()` 메서드는 숫자 값, 즉 전체 심볼 개수만 반환합니다. 모든 분석과 해석은 사용자 코드 측에서 수행됩니다.

---

## 메서드 시그니처

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `selected_only=True` — Market Watch의 심볼만 셉니다.
* `selected_only=False` — 서버에서 사용 가능한 모든 심볼을 셉니다.
* 이 메서드는 숫자 값 `total`을 담은 객체를 반환합니다.

---

## 🧩 코드 예제 — Market Watch 사용률 계산

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch 사용률:")
    print(f"  전체 {total}개 중 {used}개 사용 ({usage_pct:.1f}%)")

    return result
```

이 예제에서는 전체 심볼 개수와 Market Watch에 추가된 심볼 개수를 비교하기 위해 메서드를 서로 다른 매개변수로 두 번 호출합니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 전체 심볼 개수 가져오기

```python
all_data = await account.symbols_total(selected_only=False)
```

이 단계에서는:

* 하나의 비동기 호출이 수행됩니다.
* 서버가 플랫폼에서 사용 가능한 모든 심볼 개수를 반환합니다.
* 값은 `all_data.total` 필드에서 사용할 수 있습니다.

---

### 2️⃣ Market Watch 심볼 개수 가져오기

```python
mw_data = await account.symbols_total(selected_only=True)
```

여기서는 같은 메서드를 다시 사용하지만, 다른 데이터 범위를 대상으로 합니다.

* Market Watch에 추가된 심볼만 셉니다.
* 결과 역시 `mw_data.total` 필드로 반환됩니다.

---

### 3️⃣ 숫자 값 추출

```python
total = all_data.total
used = mw_data.total
```

이 단계에서는:

* API를 더 이상 사용하지 않습니다.
* Python에서 숫자를 다루는 일반적인 작업이 이어집니다.

---

### 4️⃣ 사용률 계산

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

사용자 코드는:

* 0으로 나누기를 방지합니다.
* Market Watch에 추가된 심볼의 비율을 계산합니다.

---

### 5️⃣ 결과 구성

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` 메서드는 숫자만 반환하며, 결과 구조는 전적으로 사용자 측에서 구성됩니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`symbols_total()`**:

* 심볼 개수를 반환합니다.
* 값을 비교하지 않습니다.
* 백분율을 계산하지 않습니다.
* 결론을 내리지 않습니다.

**`calculate_mw_usage()`**:

* 서로 다른 매개변수로 메서드를 호출합니다.
* 결과를 비교합니다.
* 계산을 수행합니다.
* 통계를 구성합니다.

---

## 요약

이 예제는 저수준 API를 다루는 단순하지만 중요한 패턴을 보여줍니다.

> **숫자 값 가져오기 → 계산 수행 → 결과 해석**

`symbols_total()` 메서드는 기본 데이터를 제공하며, 모든 분석과 결론은 사용자 코드 측에 남습니다.
