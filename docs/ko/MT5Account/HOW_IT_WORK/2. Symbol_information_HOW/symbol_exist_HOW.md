## symbol_exist — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_exist()`를 사용하여 **트레이딩 심볼이 터미널에 존재하는지** 확인하는 방법을 보여줍니다.

이 메서드는 기본적인 입력 데이터 검증에 사용됩니다. 구독 전, 거래 전, 또는 심볼 파라미터를 불러오기 전에 쓰입니다.

이 메서드는 오직 하나의 질문에만 답합니다.

> *이 이름의 심볼을 터미널이 알고 있는가?*

---

## 메서드 시그니처

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 반드시 `await`로 호출해야 합니다.
* `symbol` — 문자열로 된 심볼 이름(예: `"EURUSD"`)
* `deadline`과 `cancellation_event`는 실행 시간을 제어합니다.
* 이 메서드는 심볼 존재 여부에 대한 정보를 담은 객체를 반환합니다.

---

## 🧩 코드 예제 — 여러 심볼 확인

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'존재함' if exists else '찾을 수 없음'}")

    return results
```

이 예제에서 `symbol_exist()`는 심볼 목록을 순차적으로 확인하는 데 사용됩니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 심볼 목록 순회

```python
for symbol in symbols:
```

이 함수는 문자열 목록을 순회하며, 각 문자열은 트레이딩 심볼 이름입니다.

확인은 각 심볼마다 **순차적으로** 수행됩니다.

---

### 2️⃣ 심볼 존재 여부 확인

```python
data = await account.symbol_exist(symbol=symbol)
```

이 단계에서는 하나의 비동기 호출이 수행됩니다.

* 심볼 이름이 메서드에 전달됩니다.
* 터미널이 해당 심볼을 알고 있는지 확인합니다.
* 결과가 응답 객체로 반환됩니다.

심볼을 찾지 못해도 이 메서드는 오류를 발생시키지 않습니다 — 이 정보는 응답 데이터에 담겨 반환됩니다.

---

### 3️⃣ 확인 결과 추출

```python
results[symbol] = data.exists
```

응답 객체에는 `exists` 필드가 들어 있습니다.

* `True` — 심볼 존재
* `False` — 심볼을 찾을 수 없음

추가 심볼 정보 없이 이 사실만 딕셔너리에 저장됩니다.

---

### 4️⃣ 결과 처리

```python
for symbol, exists in results.items():
```

모든 확인이 완료된 후에 결과를 별도로 처리합니다.

이렇게 하면:

* 먼저 데이터를 수집하고
* 그다음 결정을 내리거나 정보를 표시할 수 있습니다.

---

### 5️⃣ 정보 표시

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'존재함' if exists else '찾을 수 없음'}")
```

여기서는 일반적인 애플리케이션 로직이 사용됩니다.

* 사람이 읽기 쉬운 상태가 구성됩니다.
* 심볼 이름과 확인 결과가 표시됩니다.

이 코드는 확인 자체에는 영향을 주지 않으며 — 단지 편의를 위한 것입니다.

---

## 요약

이 예제에서 `symbol_exist()`는 심볼 이름의 정확성을 검증하는 간단한 방법으로 사용됩니다.

이 메서드는 각 심볼마다 별도로 호출되어 존재 여부 정보를 반환하며, 모든 결과 처리 로직은 호출하는 코드 측에 남습니다.
