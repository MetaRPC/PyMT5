## positions_history — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `positions_history()`를 사용하여 **주어진 기간의 청산된 포지션 히스토리**를 가져오고 이를 **외부 형식(CSV)으로 데이터를 내보내는 데** 활용하는 방법을 보여줍니다.

이 시나리오에서 메서드는 과거 데이터의 소스 역할을 하며, 모든 포맷팅, 계산, 결과 저장 로직은 사용자 코드 측에서 구현됩니다.

---

## 메서드 시그니처

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `open_from` / `open_to`는 포지션 개설 시각의 범위를 정의합니다.
* `size=0`은 모든 기록을 하나의 응답으로 반환함을 의미합니다.
* 이 메서드는 어떤 집계도 없이 과거 데이터만 반환합니다.

---

## 🧩 코드 예제 — 포지션 히스토리를 CSV로 내보내기

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """청산된 포지션을 CSV로 내보냅니다"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', '심볼', '개설 시각', '청산 시각',
            '볼륨', '개설 가격', '청산 가격',
            '수익', '수수료', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)}개의 포지션을 {filename}(으)로 내보냈습니다")
```

이 예제는 저수준 메서드를 바탕으로 구축된 완전한 사용자 수준 데이터 내보내기 시나리오를 보여줍니다.

---

## 🟢 자세한 설명

---

### 1️⃣ positions_history 메서드 호출

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

이 단계에서는:

* 하나의 비동기 요청이 서버로 전송됩니다.
* 서버가 개설 시각을 기준으로 과거 포지션을 필터링합니다.
* 데이터가 `history_positions` 목록으로 반환됩니다.

이 메서드는 어떤 계산도 하지 않고 데이터를 수정하지도 않습니다.

---

### 2️⃣ CSV 파일 준비

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

이것은 전적으로 사용자 로직입니다.

* 형식 선택(CSV)
* 인코딩
* 데이터 기록 방식

API는 이 과정에 관여하지 않습니다.

---

### 3️⃣ 헤더 작성

```python
writer.writerow([
    'Ticket', '심볼', '개설 시각', '청산 시각',
    '볼륨', '개설 가격', '청산 가격',
    '수익', '수수료', 'Swap', 'Total'
])
```

열 헤더는:

* 사용자가 정의합니다.
* 선택된 필드 집합을 반영합니다.

---

### 4️⃣ 과거 포지션 순회

```python
for pos in data.history_positions:
```

각 `pos` 요소는 하나의 청산된 포지션을 나타내며 다음을 포함합니다.

* 식별자
* 개설 가격과 청산 가격
* 재무 지표

---

### 5️⃣ 시간 변환

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

시간 값은:

* protobuf 형식으로 도착합니다.
* 편리한 포맷팅을 위해 `datetime`으로 변환됩니다.

---

### 6️⃣ 사용자 계산

```python
total = pos.profit - pos.commission + pos.swap
```

포지션의 최종 결과 계산은:

* 클라이언트 측에서 수행됩니다.
* API는 집계 값을 계산하지 않습니다.

---

### 7️⃣ CSV에 행 쓰기

```python
writer.writerow([...])
```

이 단계에서는:

* 필요한 포지션 필드가 선택됩니다.
* 데이터가 문자열 형식으로 변환됩니다.
* 하나의 CSV 파일 행이 구성됩니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`positions_history()`**:

* 지정된 필터를 기준으로 포지션 히스토리를 반환합니다.
* 정렬과 시간 필터링을 수행합니다.
* 데이터를 분석하거나 포맷팅하지 않습니다.

**사용자 코드**:

* 내보내기 형식을 정의합니다.
* 계산을 수행합니다.
* 데이터 출력을 관리합니다.

---

## 요약

이 예제는 과거 데이터를 다루는 표준 패턴을 보여줍니다.

> **히스토리 가져오기 → 데이터 변환 → 외부 형식으로 저장**

`positions_history()` 메서드는 과거 포지션에 대한 접근을 제공하며, 모든 내보내기와 데이터 처리 로직은 전적으로 사용자 측에서 구현됩니다.
