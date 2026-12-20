## symbol_info_integer — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_info_integer()`를 사용하여 **트레이딩 심볼의 정수형 속성**을 가져오는 방법을 보여줍니다.

이 메서드는 MetaTrader에서 정수로 표현되는 심볼 파라미터를 읽는 데 사용됩니다. 소수점 자릿수, Spread, 거래 모드, 그 밖의 숫자 특성 등이 여기에 해당합니다.

각 메서드 호출은 **하나의 심볼에 대한 하나의 특정 정수형 속성**을 요청합니다.

---

## 메서드 시그니처

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 반드시 `await`로 호출해야 합니다.
* `symbol` — 트레이딩 심볼 이름(예: `"EURUSD"`)
* `property`는 심볼의 **어떤 정수형 속성**을 가져올지 지정합니다.
* `deadline`과 `cancellation_event`는 실행 시간을 제어합니다.
* 이 메서드는 정수형 속성 값을 담은 객체를 반환합니다.

---

## 🧩 코드 예제 — Digits와 Spread 가져오기

```python
# digits(소수점 자릿수) 가져오기
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# spread를 points 단위로 가져오기
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

이 예제에서 `symbol_info_integer()`는 가격 계산과 심볼 거래 조건에 직접적으로 영향을 주는 파라미터를 가져오는 데 사용됩니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 소수점 자릿수 요청

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

이 단계에서는 하나의 비동기 호출이 수행됩니다.

* 심볼 이름이 메서드에 전달됩니다.
* 두 번째 인수가 정수형 속성 종류(`SYMBOL_DIGITS`)를 지정합니다.
* 터미널이 결과를 담은 응답 객체를 반환합니다.

숫자 값 자체는 `result.value` 필드에 있습니다.

---

### 2️⃣ 가져온 값 사용

```python
print(f"Digits: {result.value}")
```

* `result.value` — 소수점 자릿수
* 값 타입 — `int`
* 이 값은 가격 계산에 직접 사용할 수 있습니다.

이 단계에서는 추가 API 호출이 일어나지 않습니다.

---

### 3️⃣ Spread 요청

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

같은 심볼에 대해 메서드를 다시 호출하지만, 다른 속성을 사용합니다.

중요한 점:

* 각 호출은 **정확히 하나의 속성**을 가져옵니다.
* 값은 자동으로 캐싱되지 않습니다.
* 각 속성은 별도의 호출로 요청합니다.

---

### 4️⃣ Spread 값 다루기

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — points 단위의 spread
* 값은 정수입니다.
* 변환 없이 직접 사용됩니다.

---

## 요약

이 예제에서 `symbol_info_integer()`는 트레이딩 심볼의 정수형 파라미터 소스로 사용됩니다.

이 메서드는 필요한 각 속성마다 별도로 호출되며, 가져온 값을 사용하는 모든 로직은 호출하는 코드 측에 남습니다.
