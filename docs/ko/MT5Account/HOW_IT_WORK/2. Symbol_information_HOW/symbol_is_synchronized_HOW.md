## symbol_is_synchronized — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_is_synchronized()`를 사용하여 **심볼이 사용할 준비가 되었는지**를 판별하는 방법과, 이를 바탕으로 서버와의 심볼 동기화를 기다리는 로직을 구현하는 방법을 보여줍니다.

심볼 동기화는 다음을 의미합니다.

* 터미널이 해당 상품의 데이터를 불러왔습니다.
* 심볼이 호가, 세션, tick을 가져올 수 있도록 사용 가능합니다.

동기화가 완료되기 전에는 많은 시장 메서드가 비어 있거나 잘못된 데이터를 반환할 수 있습니다.

---

## 메서드 시그니처

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `symbol` — 트레이딩 심볼 이름
* 이 메서드는 동기화 플래그를 담은 객체를 반환합니다.
* 이 메서드는 동기화를 시작하지 않으며, 현재 상태만 보고합니다.

---

## 🧩 코드 예제 — 심볼 동기화 대기

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol}은(는) 이미 동기화됨")
        return True

    print(f"{symbol} 선택 중...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol}이(가) {attempt + 1}회 시도 후 동기화됨")
            return True

        print(f"시도 {attempt + 1}/{max_retries}: 아직 대기 중...")

    print(f"{max_retries}회 시도 후에도 {symbol} 동기화 실패")
    return False
```

이 예제는 전형적인 패턴을 보여줍니다. **확인 → 시작 → 대기 → 재확인**.

---

## 🟢 자세한 설명

---

### 1️⃣ 현재 동기화 상태 확인

```python
result = await account.symbol_is_synchronized(symbol)
```

이 단계에서는:

* 하나의 비동기 호출이 수행됩니다.
* 서버가 심볼의 동기화 여부를 보고합니다.
* 결과는 `result.synchronized` 필드에서 사용할 수 있습니다.

값이 `True`이면 추가 작업이 필요하지 않습니다.

---

### 2️⃣ 터미널에서 심볼 선택

```python
await account.symbol_select(symbol, True)
```

심볼이 아직 동기화되지 않았으면:

* 강제로 Market Watch에 선택(추가)됩니다.
* 이로써 해당 심볼의 데이터 불러오기 과정이 시작됩니다.

중요: 동기화는 즉시 이루어지지 않습니다.

---

### 3️⃣ 대기를 포함한 반복 확인

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

지연 시간을 점차 늘려가며 대기하도록 구현되어 있습니다.

* 첫 번째 시도 — 0.5초 후
* 이후 지연 시간이 점진적으로 증가

이는 서버가 데이터 불러오기를 완료할 수 있도록 해줍니다.

---

### 4️⃣ 대기 후 결과 확인

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

각 대기 후에는:

* 재확인이 수행됩니다.
* 동기화가 완료되면 함수가 `True`를 반환합니다.

---

### 5️⃣ 동기화 실패 처리

```python
print(f"{max_retries}회 시도 후에도 {symbol} 동기화 실패")
return False
```

모든 시도 후에도 심볼이 동기화되지 않으면:

* 사용 불가능한 것으로 간주됩니다.
* 더 이상 해당 심볼로 작업을 수행하지 않습니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`symbol_is_synchronized()`**:

* 심볼의 현재 동기화 상태를 보고합니다.
* 데이터 불러오기를 시작하지 않습니다.
* 동기화 완료를 기다리지 않습니다.

**`ensure_symbol_synchronized()`**:

* 동기화가 없을 때 무엇을 할지 결정합니다.
* 심볼 선택을 시작합니다.
* 대기와 재시도를 구현합니다.
* 최종 결정을 내립니다.

---

## 요약

이 예제는 저수준 API에서 상태를 다루는 전형적인 패턴을 보여줍니다.

> **상태 확인 → 동작 시작 → 재확인 → 의사 결정**

`symbol_is_synchronized()` 메서드는 현재 상태에 대한 정보만 제공하며, 동기화 과정을 기다리고 관리하는 모든 로직은 사용자 코드 측에서 구현됩니다.
