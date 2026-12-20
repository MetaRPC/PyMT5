## symbol_info_tick — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_info_tick()`을 사용하여 심볼의 현재 tick을 가져오고 **거래 전에 시장 데이터를 사용자 정의 방식으로 검증**하는 방법을 보여줍니다.

tick은 사용 가능한 가장 최근의 시장 정보(Bid, Ask, 시간 등)입니다. tick 자체만으로는 데이터가 거래에 적합하다는 보장이 없으므로, 이 예제는 이 데이터를 사용자 측에서 어떻게 검증하는지 곧바로 보여줍니다.

---

## 메서드 시그니처

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `symbol` — 트레이딩 심볼 이름
* 이 메서드는 마지막으로 알려진 tick을 담은 객체를 반환합니다.
* 이 메서드는 데이터 정확성 검사를 수행하지 않습니다.

---

## 🧩 코드 예제 — 거래 전 tick 검증

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"잘못된 가격: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"잘못된 spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick이 너무 오래됨: {age}초")
                return False

        print("tick 검증 통과")
        return True

    except Exception as e:
        print(f"검증 오류: {e}")
        return False
```

이 예제는 **트레이딩 작업을 전송하기 전**에 수행하는 전형적인 안전 검사를 보여줍니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 마지막 tick 가져오기

```python
tick = await account.symbol_info_tick(symbol)
```

이 단계에서는:

* 하나의 비동기 호출이 수행됩니다.
* 터미널이 심볼의 마지막으로 알려진 tick을 반환합니다.
* `tick` 객체는 가격과 시간을 담고 있습니다.

이 메서드는 해석 없이 데이터를 "있는 그대로" 반환합니다.

---

### 2️⃣ Bid와 Ask 가격 확인

```python
if tick.bid <= 0 or tick.ask <= 0:
```

유효한 가격이 있는지 확인합니다.

* `<= 0` 값은 유효한 호가가 없음을 나타냅니다.
* 그러한 데이터는 거래에 사용할 수 없습니다.

---

### 3️⃣ Spread 확인

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

여기서는 가격의 논리적 정확성을 확인합니다.

* Ask는 Bid보다 커야 합니다.
* spread는 양수여야 합니다.

---

### 4️⃣ tick 신선도 확인

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

tick 시간을 현재 시간과 비교합니다.

* `tick.time_utc` — Unix timestamp
* tick의 경과 시간을 초 단위로 계산합니다.

---

```python
if age > 10:
```

이 예제는 사용자 정의 규칙을 사용합니다.

* 10초보다 오래된 tick은 거래에 적합하지 않은 것으로 간주합니다.

이는 API 규칙이 아니라 애플리케이션 코드의 결정입니다.

---

### 5️⃣ 검증 성공

```python
print("tick 검증 통과")
return True
```

모든 검사를 통과하면 tick이 유효한 것으로 간주됩니다.

---

### 6️⃣ error 처리

```python
except Exception:
    return False
```

tick을 가져오거나 확인하는 중에 발생한 어떤 error든 거래 금지로 이어집니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`symbol_info_tick()`**:

* 마지막 tick을 반환합니다.
* 그 정확성을 확인하지 않습니다.
* 데이터 신선도를 평가하지 않습니다.

**`validate_tick()`**:

* 가격을 확인합니다.
* spread를 확인합니다.
* tick의 경과 시간을 확인합니다.
* 거래 허용 여부를 결정합니다.

---

## 요약

이 예제는 저수준 API를 다루는 기본 패턴을 보여줍니다.

> **저수준 데이터 → 사용자 정의 검증 → 트레이딩 결정**

`symbol_info_tick()` 메서드는 원시 시장 데이터를 제공하며, 그 해석과 검증을 위한 모든 로직은 사용자 측에 남습니다.
