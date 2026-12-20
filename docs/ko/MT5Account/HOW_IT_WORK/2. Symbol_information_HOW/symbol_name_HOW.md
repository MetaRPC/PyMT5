## symbol_name — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_name()`을 사용하여 **인덱스로 트레이딩 심볼 이름**을 가져오는 방법과, 이를 바탕으로 error 처리를 포함해 안전하게 심볼 목록을 구성하는 방법을 보여줍니다.

`symbol_name()` 메서드 자체는 매우 단순합니다 — 주어진 인덱스에 해당하는 심볼 이름을 반환합니다. 다만 실제로는 거의 항상 **`symbols_total()`과 쌍으로**, 그리고 루프 안에서 사용됩니다.

---

## 메서드 시그니처

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `index` — 심볼 인덱스(번호는 `0`부터 시작)
* `selected`는 심볼 목록을 어디에서 가져올지 결정합니다.

  * `True` — Market Watch의 심볼만
  * `False` — 사용 가능한 모든 심볼
* 이 메서드는 심볼 이름을 담은 객체를 반환합니다.

---

## 🧩 코드 예제 — 심볼 목록 안전하게 가져오기

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"인덱스 {i}의 심볼을 가져오는 중 오류: {e}")
                continue

        print(f"{total}개 중 {len(symbols)}개의 심볼을 성공적으로 가져왔습니다")

    except Exception as e:
        print(f"심볼 개수를 가져오는 중 오류: {e}")

    return symbols
```

이 예제는 error에 강인하게 심볼 목록을 순회하는 방법을 보여줍니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 심볼 개수 가져오기

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

이 단계에서는:

* 별도의 저수준 호출이 수행됩니다.
* 서버가 전체 심볼 개수를 반환합니다.
* 이 값이 루프의 경계로 사용됩니다.

이 단계가 없으면 `symbol_name()`을 올바르게 사용할 수 없습니다.

---

### 2️⃣ 인덱스 순회

```python
for i in range(total):
```

이 코드는 가능한 모든 인덱스를 순회합니다.

* 각 인덱스는 하나의 심볼에 대응합니다.
* 순서는 서버가 결정합니다.

인덱스는 심볼에 대한 안정적인 식별자가 아닙니다.

---

### 3️⃣ 인덱스로 심볼 이름 가져오기

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

이 단계에서는:

* 하나의 비동기 호출이 수행됩니다.
* 서버가 주어진 인덱스에 해당하는 심볼 이름을 반환합니다.
* 이름은 `symbol_data.name` 필드에서 사용할 수 있습니다.

이 메서드는 심볼에 대한 추가 정보를 반환하지 않습니다.

---

### 4️⃣ 로컬 error 처리

```python
except Exception as e:
    print(f"인덱스 {i}의 심볼을 가져오는 중 오류: {e}")
    continue
```

여기서는 중요한 보호 로직이 구현됩니다.

* 심볼 하나를 가져오다 발생한 error가 전체 과정을 중단시키지 않습니다.
* 문제가 된 인덱스는 그냥 건너뜁니다.
* 루프는 계속됩니다.

이는 큰 심볼 목록을 다룰 때 특히 중요합니다.

---

### 5️⃣ 심볼 개수 error 처리

```python
except Exception as e:
    print(f"심볼 개수를 가져오는 중 오류: {e}")
```

전체 심볼 개수를 가져오지 못한 경우:

* 더 이상 순회가 불가능합니다.
* 함수가 빈 목록을 반환합니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`symbol_name()`**:

* 인덱스로 심볼 이름을 반환합니다.
* 전체 심볼 개수를 알지 못합니다.
* 목록 순회를 관리하지 않습니다.
* 순회 중 error를 처리하지 않습니다.

**`get_symbols_safe()`**:

* 심볼 개수를 가져옵니다.
* 루프를 관리합니다.
* error를 처리합니다.
* 최종 목록을 구성합니다.

---

## 요약

이 예제는 인덱스 기반 저수준 메서드를 다루는 표준 패턴을 보여줍니다.

> **크기 가져오기 → 순회 → error 처리 → 결과 수집**

`symbol_name()` 메서드는 최소한의 데이터 접근을 제공하며, 모든 순회와 복원력 로직은 사용자 코드 측에서 구현됩니다.
