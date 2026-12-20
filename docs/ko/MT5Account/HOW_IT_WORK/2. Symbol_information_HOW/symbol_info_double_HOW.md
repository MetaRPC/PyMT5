## symbol_info_double — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_info_double()`을 사용하여 **트레이딩 심볼의 숫자형 속성**을 가져오는 방법을 보여줍니다.

이 메서드는 MetaTrader에서 부동소수점 숫자로 표현되는 심볼 파라미터를 읽는 데 사용됩니다. swap, spread, 가격 단위, 최소 거리, 그 밖의 거래 특성 등이 여기에 해당합니다.

각 메서드 호출은 **하나의 심볼에 대한 하나의 특정 숫자형 속성**을 요청합니다.

---

## 메서드 시그니처

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 반드시 `await`로 호출해야 합니다.
* `symbol` — 트레이딩 심볼 이름(예: `"GBPUSD"`)
* `property`는 심볼의 **어떤 숫자형 속성**을 가져올지 지정합니다.
* `deadline`과 `cancellation_event`는 실행 시간을 제어합니다.
* 이 메서드는 숫자형 속성 값을 담은 객체를 반환합니다.

---

## 🧩 코드 예제 — 심볼의 swap 요율 가져오기

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # 롱 swap 가져오기
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # 숏 swap 가져오기
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol}의 Swap:")
    print(f"  롱: {long_swap_data.value:.2f}")
    print(f"  숏: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

이 예제에서 `symbol_info_double()`은 한 심볼의 롱 포지션과 숏 포지션에 대한 swap 값을 가져오는 데 사용됩니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 심볼의 숫자형 속성 요청

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

이 단계에서는 하나의 비동기 호출이 수행됩니다.

* 심볼 이름이 메서드에 전달됩니다.
* 두 번째 인수가 숫자형 속성의 종류를 지정합니다.
* 터미널에 대한 요청이 실행됩니다.

결과는 속성 값을 담은 응답 객체입니다.

---

### 2️⃣ 다른 속성을 위한 반복 호출

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

이 메서드는 다시 호출되지만, 다른 `property` 값을 사용합니다.

중요한 점:

* 각 호출은 **정확히 하나의 속성**을 요청합니다.
* 값은 캐싱되지 않습니다.
* 각 파라미터는 별도의 요청으로 가져옵니다.

---

### 3️⃣ 숫자 값 추출

```python
long_swap_data.value
short_swap_data.value
```

반환된 객체에는 `value` 필드가 들어 있습니다.

* 이 필드는 숫자형 속성 값을 담고 있습니다.
* 값 타입은 `float`입니다.

`.value`를 추출한 후에는 그 숫자를 일반적인 Python 값처럼 다룰 수 있습니다.

---

### 4️⃣ 가져온 데이터 사용

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

가져온 값들을 딕셔너리로 결합합니다.

이는 오로지 호출하는 코드의 편의를 위한 것입니다 — `symbol_info_double()` 메서드는:

* 속성을 결합하지 않습니다.
* 값을 해석하지 않습니다.
* 그 값이 어떻게 사용될지 알지 못합니다.

---

## 요약

이 예제에서 `symbol_info_double()`은 트레이딩 심볼의 숫자형 파라미터 소스로 사용됩니다.

이 메서드는 가져와야 할 속성 수만큼 호출되며, 모든 처리와 데이터 결합 로직은 사용자 측에서 수행됩니다.
