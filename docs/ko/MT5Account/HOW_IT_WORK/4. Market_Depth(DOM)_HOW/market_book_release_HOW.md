## market_book_release — 동작 방식

---

## 📌 개요

`market_book_release()` 메서드는 심볼에 대한 **Depth of Market(DOM) 작업을 명시적으로 종료**하도록 설계되었습니다.

이 메서드는 데이터 조회나 시장 분석을 위한 것이 아니라, **resource로서의 DOM 수명 주기를 올바르게 관리**하기 위한 것입니다.

이 메서드는 호가창 작업이 완료되면 **항상** 호출해야 합니다.

---

## market_book_release가 존재하는 이유

DOM은 **일회성 요청**이 아니라 활성 resource입니다.

* `market_book_add()`를 호출하여 열립니다.
* 서버와 터미널이 유지합니다.
* resource를 소비합니다.
* 시간에 걸쳐 존재합니다.

`market_book_release()`는 시스템에 다음을 **명시적으로 알리기** 위해 필요합니다.

> "이 호가창은 더 이상 필요하지 않으므로 resource를 해제해도 됩니다"

이 호출이 없으면 DOM은 활성 상태로 간주됩니다.

---

## 메서드 시그니처

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기입니다.
* 이미 수립된 connection 안에서 동작합니다.
* 시장 데이터를 반환하지 않습니다.
* 서버와의 connection을 닫지 않습니다.

---

## 🧩 코드 예제 — Context Manager를 통한 확실한 구독 취소

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} DOM 구독 실패")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

이 예제는 `market_book_release()`의 올바른 사용 패턴을 보여줍니다.

---

## 🟢 자세한 설명

---

### 1️⃣ DOM 열기

```python
await account.market_book_add(symbol)
```

DOM이 활성 상태로 전환됩니다.

* 터미널이 호가창 유지를 시작합니다.
* 데이터를 `market_book_get()`을 통해 사용할 수 있게 됩니다.

---

### 2️⃣ Context 안에서 호가창 다루기

```python
yield
```

이 블록에서는:

* DOM이 열려 있음이 보장됩니다.
* 그 상태를 안전하게 요청할 수 있습니다.
* 사용자 코드는 어떤 방식으로든 종료할 수 있습니다.

---

### 3️⃣ 자동 구독 취소

```python
await account.market_book_release(symbol)
```

이 코드는 **항상** 실행됩니다.

* 정상 종료 시
* `return` 시
* 예외 발생 시

이것은 resource를 올바르게 해제하기 위한 핵심 보장입니다.

---

## market_book_release가 하는 일과 하지 않는 일

**하는 일:**

* 심볼의 DOM을 닫습니다.
* 터미널과 서버의 resource를 해제합니다.
* 호가창 구독을 종료합니다.

**하지 않는 일:**

* connection을 닫지 않습니다.
* 트레이딩 세션을 종료하지 않습니다.
* 다른 심볼에 영향을 주지 않습니다.
* 데이터를 반환하지 않습니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`market_book_release()`**:

* DOM 수명 주기를 관리합니다.
* resource 작업을 종료합니다.

**사용자 코드**:

* DOM이 더 이상 필요하지 않은 시점을 결정합니다.
* release 호출을 보장합니다.
* 아키텍처를 정의합니다(try/finally, context manager 등).

---

## 요약

`market_book_release()` 메서드는 하나의 명확한 목적을 위해 만들어졌습니다.

> **호가창 작업을 명시적이고 안전하게 종료하기**

이것은 선택 사항이 아니며, DOM을 다루는 모든 작업에서 **필수 단계**로 간주해야 합니다.

올바른 사용 패턴:

> **DOM 열기 → 작업 → 항상 resource 해제**
