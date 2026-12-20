## symbol_info_session_trade — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_info_session_trade()`를 사용하여 **현재 시점에 심볼에 대한 거래가 허용되는지**를 판별하는 방법을 보여줍니다.

호가 세션과 달리, 거래 세션은 다른 질문에 답합니다.

> *지금 이 심볼에 대해 **거래를 개설하고 청산**할 수 있는가?*

이는 주문을 전송하기 전에 사용하는 전형적인 안전 검사입니다.

---

## 메서드 시그니처

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `symbol` — 트레이딩 심볼 이름
* `day_of_week` — 거래 세션을 확인할 요일
* `session_index` — 하루 안에서의 거래 세션 인덱스(`0`부터 번호 매김)
* 이 메서드는 거래 세션의 시작 시각과 종료 시각을 담은 객체를 반환합니다.

---

## 🧩 코드 예제 — 지금 거래가 허용되는지 확인

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # 일요일
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

이 예제에서는 메서드를 사용하여 현재 시점에 **하나의 거래 세션**을 확인합니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 현재 요일 판별

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

여기서는 API 호출을 위한 데이터를 준비합니다.

* `datetime.weekday()`는 `0`(월요일)부터 `6`(일요일)까지의 숫자를 반환합니다.
* MT5의 `DayOfWeek` enum은 다음을 사용합니다.

  * `0` — 일요일
  * `1` — 월요일
  * …

이 코드는 값을 `symbol_info_session_trade()` 메서드가 기대하는 형식으로 변환합니다.

---

### 2️⃣ 거래 세션 요청

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

이 단계에서는 하나의 비동기 호출이 수행됩니다.

이 메서드는 다음 질문에 답합니다.

> *이 요일에 이 심볼에 대해 인덱스 0의 거래 세션이 있는가?*

세션이 존재하면:

* 거래 시작 시각과 종료 시각을 담은 객체가 반환됩니다.

세션이 존재하지 않으면:

* 서버가 error를 반환합니다.
* 제어가 `except` 블록으로 넘어갑니다.

---

### 3️⃣ 현재 시간을 API 형식으로 변환

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

거래 세션 시간은 **하루의 시작으로부터의 초 단위 수**로 반환됩니다.

현재 시간을 세션 경계와 올바르게 비교하기 위해 같은 형식으로 변환합니다.

---

### 4️⃣ 시간 구간 일치 확인

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

이것이 이 예제의 핵심 확인입니다.

* 현재 시간이 거래 세션 안에 있으면
* 거래가 허용되는 것으로 간주합니다.

현재 시간이 구간을 벗어나면 — 거래가 닫혀 있습니다.

---

### 5️⃣ 거래 세션 없음 처리

```python
except Exception:
    return False
```

다음과 같은 경우:

* 거래 세션이 존재하지 않음
* 해당 요일이 비거래일임
* 해당 세션 인덱스가 없음

함수는 `False`를 반환합니다.

거래 세션이 없는 것은 정상적인 상황으로 처리됩니다.

---

## 요약

이 예제에서 `symbol_info_session_trade()`는 현재 시점에 심볼에 대한 거래가 허용되는지 확인하는 데 사용됩니다.

이 메서드는 하나의 거래 세션의 시간 경계를 반환하며, 현재 시간 판별, 비교, 결과 해석을 위한 모든 로직은 사용자 코드 측에서 수행됩니다.
