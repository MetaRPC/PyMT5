## symbol_info_string — 동작 방식 (SYMBOL_PATH)

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_info_string()`을 사용하여 심볼의 문자열 속성을 가져오고 이를 애플리케이션 코드 수준에서 파싱하는 방법을 보여줍니다.

이 예제는 `SYMBOL_PATH` 속성을 사용하며, 이는 MetaTrader 터미널의 Market Watch 계층 구조에서 심볼이 위치한 곳을 설명합니다.

---

## 메서드 시그니처

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `symbol` — 트레이딩 심볼 이름
* `property`는 심볼의 어떤 문자열 속성을 가져올지 지정합니다.
* 이 메서드는 문자열 속성 값을 담은 객체를 반환합니다.

---

## 🧩 코드 예제 — 심볼 경로 가져오기와 파싱

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"심볼 경로: {path}")
print(f"계층: {' > '.join(folders)}")
```

이 예제에서 `symbol_info_string()` 메서드는 심볼 경로를 가져오는 데 사용되며, 그 후 문자열이 개별 레벨로 파싱됩니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 심볼의 문자열 속성 요청

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

이 단계에서는:

* 하나의 비동기 호출이 수행됩니다.
* 심볼 이름과 문자열 속성 종류가 터미널에 전달됩니다.
* 응답 객체가 반환됩니다.

메서드 자체는 값을 해석하지 않습니다 — 단지 심볼과 연관된 문자열을 반환할 뿐입니다.

---

### 2️⃣ 값 추출

```python
path = result.value
```

여기서:

* `result.value` — 일반적인 Python 문자열
* 예시 값:

```
Forex\\Majors\\EURUSD
```

이 줄 이후로 API 작업은 끝나고, 이후로는 로컬 값만 사용됩니다.

---

### 3️⃣ 문자열을 레벨로 파싱

```python
folders = path.split("\\")
```

레벨 구분자는 `\\` 문자입니다.

결과는 문자열 목록입니다.

```python
["Forex", "Majors", "EURUSD"]
```

문자열 파싱은 전적으로 사용자 코드 측에서 수행됩니다.

---

### 4️⃣ 사람이 읽기 쉬운 표현

```python
print(f"계층: {' > '.join(folders)}")
```

이 단계는 API와 관련이 없습니다.

다음과 같은 용도로만 필요합니다.

* 계층의 시각적 표시
* 디버깅
* 인터페이스 출력

---

## SYMBOL_PATH의 의미

`SYMBOL_PATH`는 MetaTrader 터미널의 **Market Watch 트리에서 심볼이 위치한 곳**을 나타내는 문자열 설명입니다.

경로의 마지막 요소는 항상 심볼 자신에 대응하며, 그 앞의 모든 요소는 심볼이 표시되는 그룹입니다.

예를 들어:

```
Forex\\Majors\\EURUSD
```

이것이 의미하는 바는:

> 심볼 `EURUSD`는 `Forex` 그룹 안의 `Majors` 그룹에 위치합니다

---

## 중요한 참고 사항

`SYMBOL_PATH` 구조는:

* 표준화되어 있지 않습니다.
* 브로커마다 다를 수 있습니다.
* 깊이가 다를 수 있습니다.

따라서 이 경로는 엄격한 형식이 아니라 **설명적인 메타데이터**로 간주해야 합니다.

---

## 요약

이 예제에서 `symbol_info_string()`은 심볼의 문자열 속성을 가져와 애플리케이션 코드에서 파싱하는 데 사용됩니다.

이 메서드는 해석 없이 문자열을 반환하며, 값을 분석하고 사용하는 모든 로직은 전적으로 사용자 측에 있습니다.
