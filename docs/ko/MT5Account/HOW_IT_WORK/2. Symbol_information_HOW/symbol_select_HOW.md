## symbol_select — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_select()`를 사용하여 **Market Watch 구성 요소를 관리**하는 방법, 즉 심볼을 추가하고 제거하는 방법을 보여줍니다.

이 예제는 실용적인 작업을 구현합니다. 미리 정의한 목록을 제외한 모든 심볼을 Market Watch에서 정리하는 것입니다.

---

## 메서드 시그니처

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `symbol` — 트레이딩 심볼 이름
* `select=True`는 심볼을 Market Watch에 추가합니다.
* `select=False`는 심볼을 Market Watch에서 제거합니다.
* 이 메서드는 작업 결과를 반환합니다.

---

## 🧩 코드 예제 — Market Watch 정리

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"제거됨: {symbol}")

    print(f"Market Watch에서 {len(removed)}개의 심볼을 제거했습니다")
    return removed
```

이 예제는 표시되는 심볼 목록을 관리하기 위해 `symbol_select()`를 실용적으로 사용하는 방법을 보여줍니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 선택된 심볼 개수 가져오기

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

이 단계에서는:

* Market Watch에 있는 심볼 개수를 요청합니다.
* 이 값이 순회의 경계로 사용됩니다.

---

### 2️⃣ 인덱스로 심볼 순회

```python
for i in range(total):
```

이 코드는 현재 Market Watch에 추가되어 있는 모든 심볼을 순차적으로 순회합니다.

---

### 3️⃣ 심볼 이름 가져오기

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

이 단계에서는:

* 인덱스로 심볼 이름을 가져옵니다.
* 이 이름을 제거 여부 결정에 사용합니다.

---

### 4️⃣ Market Watch에서 심볼 제거

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

심볼이 `keep_symbols` 목록에 없으면:

* `symbol_select()`를 `select=False`로 호출합니다.
* 해당 심볼을 Market Watch에서 제거하라는 명령이 터미널로 전송됩니다.

---

### 5️⃣ 작업 결과 확인

```python
if data.success:
```

이 메서드는 `success` 플래그를 담은 객체를 반환합니다.

* `True` — 작업이 성공적으로 완료됨
* `False` — 작업이 완료되지 않음

결과를 어떻게 해석할지는 사용자 코드가 결정합니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`symbol_select()`**:

* Market Watch에 심볼을 추가하거나 제거합니다.
* 하나의 특정 작업을 수행합니다.
* 작업 결과를 반환합니다.

**`cleanup_market_watch()`**:

* 어떤 심볼을 유지할지 결정합니다.
* 목록 순회를 관리합니다.
* 제거 여부를 결정합니다.
* 결과를 집계합니다.

---

## 요약

이 예제는 저수준 API를 통한 상태 관리 패턴을 보여줍니다.

> **현재 상태 가져오기 → 의사 결정 → 상태 변경 → 결과 확인**

`symbol_select()` 메서드는 심볼을 추가하거나 제거하는 원자적 작업을 수행하며, 모든 Market Watch 관리 로직은 사용자 코드 측에서 구현됩니다.
