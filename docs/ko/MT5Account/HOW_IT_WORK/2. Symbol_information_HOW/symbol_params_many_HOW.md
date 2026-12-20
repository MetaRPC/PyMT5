## symbol_params_many — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_params_many()`를 사용하여 페이지네이션 로딩으로 **모든 심볼의 파라미터**를 가져오는 방법을 보여줍니다.

`symbol_params_many()` 메서드는 여러 심볼의 정보를 한 번에 일괄 가져오도록 설계되었습니다. 심볼 개수가 많을 수 있으므로 API는 **페이지네이션**을 사용합니다.

---

## 메서드 시그니처

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* 요청 파라미터는 `SymbolParamsManyRequest` 객체를 통해 전달됩니다.
* 페이지네이션 설정은 request에 지정합니다.
* 이 메서드는 호출당 한 페이지의 데이터를 반환합니다.

---

## 🧩 코드 예제 — 모든 페이지 순회

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"페이지 {page_number}: {len(data.symbol_infos)}개의 심볼을 가져옴")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"가져온 전체 심볼: {len(all_symbols)}")
    return all_symbols
```

이 예제에서 `symbol_params_many()` 메서드는 루프 안에서 사용되어 모든 페이지를 순차적으로 가져옵니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 페이지네이션 파라미터 초기화

```python
page_number = 0
items_per_page = 100
```

* `page_number`는 페이지 번호를 지정합니다(번호는 `0`부터 시작).
* `items_per_page`는 페이지당 최대 심볼 개수를 결정합니다.

페이지 크기는 속도와 데이터 양 사이의 균형을 고려하여 사용자가 선택합니다.

---

### 2️⃣ request 구성

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

루프의 각 단계에서는:

* 새로운 request 객체가 생성됩니다.
* 거기에 현재 페이지 파라미터가 설정됩니다.

이 메서드는 페이지네이션 상태를 저장하지 않습니다 — 모든 페이지 관리는 사용자 코드 측에 있습니다.

---

### 3️⃣ 한 페이지 데이터 가져오기

```python
data = await account.symbol_params_many(request)
```

이 단계에서는:

* 하나의 비동기 호출이 수행됩니다.
* 서버가 한 페이지의 심볼을 반환합니다.
* 응답에는 다음이 포함됩니다.

  * 현재 페이지의 심볼 파라미터 목록
  * 전체 심볼 개수(`symbols_total`)

---

### 4️⃣ 결과 누적

```python
all_symbols.extend(data.symbol_infos)
```

가져온 데이터가 전체 목록에 추가됩니다.

API는 페이지를 자동으로 집계하지 않습니다 — 이는 사용자 코드에서 수동으로 수행합니다.

---

### 5️⃣ 루프 종료 조건

```python
if len(all_symbols) >= data.symbols_total:
    break
```

루프는 다음과 같을 때 종료됩니다.

* 수집한 심볼 개수가 전체 개수에 도달했을 때

---

```python
if len(data.symbol_infos) == 0:
    break
```

추가 안전 검사:

* 서버가 빈 페이지를 반환했다면
* 추가 요청은 의미가 없습니다.

---

### 6️⃣ 다음 페이지로 이동

```python
page_number += 1
```

현재 페이지를 처리한 후 번호를 증가시키고 루프를 계속합니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`symbol_params_many()`**:

* 한 페이지의 심볼 파라미터를 반환합니다.
* 전체 심볼 개수를 보고합니다.
* 페이지네이션을 관리하지 않습니다.
* 데이터를 집계하지 않습니다.

**`get_all_symbols()`**:

* 페이지 번호를 관리합니다.
* 결과를 누적합니다.
* 종료 조건을 판별합니다.
* 최종 목록을 구성합니다.

---

## 요약

이 예제는 페이지네이션 기반 저수준 메서드를 다루는 표준 패턴을 보여줍니다.

> **페이지 요청 → 데이터 처리 → 조건 확인 → 다음 페이지 요청**

`symbol_params_many()` 메서드는 페이지 단위로 데이터에 대한 접근을 제공하며, 모든 순회와 집계 로직은 사용자 코드 측에서 구현됩니다.
