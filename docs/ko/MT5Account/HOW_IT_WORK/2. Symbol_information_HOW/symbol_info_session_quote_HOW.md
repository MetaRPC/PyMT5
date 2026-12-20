## symbol_info_session_quote — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_info_session_quote()`를 사용하여 트레이딩 심볼의 **호가 세션**을 가져오는 방법을 보여줍니다.

이 메서드는 특정 요일에 특정 심볼에 대해 **터미널이 몇 시에 호가를 게시하는지**를 판별하는 데 사용됩니다.

중요:

* 이것은 거래 가능 여부가 아니라 *호가*에 관한 것입니다.
* 세션은 요일마다 다를 수 있습니다.
* 하루에 여러 세션이 있을 수 있습니다.

---

## 메서드 시그니처

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 반드시 `await`로 호출해야 합니다.
* `symbol` — 트레이딩 심볼 이름(예: `"EURUSD"`)
* `day_of_week` — 특정 요일
* `session_index` — 하루 안에서의 세션 인덱스(번호는 `0`부터 시작)
* 이 메서드는 세션 시작 시각과 종료 시각을 담은 객체를 반환합니다.

---

## 🧩 코드 예제 — 주간 전체 호가 세션 가져오기

```python
days = {
    market_info_pb2.SUNDAY: "일요일",
    market_info_pb2.MONDAY: "월요일",
    market_info_pb2.TUESDAY: "화요일",
    market_info_pb2.WEDNESDAY: "수요일",
    market_info_pb2.THURSDAY: "목요일",
    market_info_pb2.FRIDAY: "금요일",
    market_info_pb2.SATURDAY: "토요일"
}

print("EURUSD 호가 세션:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} 세션 없음")
```

이 예제에서는 각 요일마다 **첫 번째 호가 세션(`session_index = 0`)**을 요청합니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 요일 순회

```python
for day_enum, day_name in days.items():
```

이 코드는 모든 요일을 순차적으로 순회합니다.

* `day_enum`은 API를 호출할 때 사용됩니다.
* `day_name`은 포맷된 출력에만 사용됩니다.

각 요일은 독립적으로 처리됩니다.

---

### 2️⃣ 호가 세션 요청

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

이 단계에서는 하나의 비동기 호출이 수행됩니다.

이 메서드는 다음 질문에 답합니다.

> *이 요일에 이 심볼에 대해 인덱스 0의 호가 세션이 있는가?*

세션이 존재하면:

* 시작 시각과 종료 시각을 담은 객체가 반환됩니다.

세션이 없으면:

* 서버가 error를 반환합니다.
* 제어가 `except`로 넘어갑니다.

---

### 3️⃣ 세션 시간 형식

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

세션 시작 시각과 종료 시각은 **하루의 시작으로부터의 초 단위 수**로 반환됩니다.

`HH:MM` 형식으로의 변환은 전적으로 사용자 코드 측에서 수행됩니다.

API는 원시 시간 값만 반환합니다.

---

### 4️⃣ 세션 정보 표시

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

세션이 존재하면:

* 요일이 표시됩니다.
* 호가 구간이 표시됩니다.

이것은 순수하게 데이터의 시각적 표현입니다.

---

### 5️⃣ 세션 없음 처리

```python
except Exception:
    print(f"  {day_name:10s} 세션 없음")
```

주어진 요일에 인덱스 `0`의 호가 세션이 없으면:

* 예외가 포착됩니다.
* `세션 없음` 메시지가 표시됩니다.

세션이 없는 것은 정상적인 상황으로 처리됩니다.

---

## 요약

이 예제에서 `symbol_info_session_quote()`는 트레이딩 심볼의 호가 세션 정보를 가져오는 데 사용됩니다.

이 메서드는 지정된 요일과 인덱스에 대해 하나의 세션의 시작 시각과 종료 시각을 반환하며, 요일 순회, 시간 포맷팅, 세션 없음 처리를 위한 모든 로직은 사용자 코드 측에 남습니다.
