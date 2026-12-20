## on_positions_and_pending_orders_tickets — 동작 방식

---

## 📌 개요

이 예제는 스트리밍 저수준 메서드 `on_positions_and_pending_orders_tickets()`를 사용하여 계좌의 트레이딩 상태 변화를 추적하고 이러한 변화를 사용자 정의 이벤트로 변환하는 **완전한 사용 시나리오**를 보여줍니다.

이 예제의 핵심 아이디어:

> 서버는 **무슨 일이 정확히 일어났는지 보고하지 않으며** — 오직 현재 상태만 반환합니다.
> 모든 해석은 클라이언트 측에서 수행됩니다.

---

## 메서드 시그니처

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 코드 예제 — ticket 변화를 파일로 기록하는 로거

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 단계별 자세한 설명

---

### 1️⃣ 사용자 상태 초기화

```python
prev_positions = set()
prev_orders = set()
```

사용자 코드는 비교에 사용할 **로컬 상태**를 미리 생성합니다.

API 메서드는 **히스토리를 저장하지 않으며** 이전 호출에 대한 정보가 없습니다.

---

### 2️⃣ 로그 파일 열기

```python
with open('ticket_changes.log', 'w') as logfile:
```

이것은 순수하게 사용자의 책임입니다.

* 파일 형식
* 저장 방식
* 기록 정책

API는 여기에 관여하지 않습니다.

---

### 3️⃣ 스트리밍 갱신 구독

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

이 단계에서는:

* 오래 지속되는 스트림이 생성됩니다.
* 서버가 주기적으로 **전체 스냅샷**을 보냅니다.
* 취소될 때까지 루프가 계속됩니다.

---

### 4️⃣ 현재 스냅샷 수신

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

각 갱신에는 다음이 포함됩니다.

* 포지션 ticket ID의 전체 목록
* 대기 주문 ticket ID의 전체 목록

이것은 이벤트가 아니라 **상태**입니다.

---

### 5️⃣ 사용자 diff 로직

```python
current_positions - prev_positions
prev_positions - current_positions
```

여기서 핵심적인 사용자 작업이 이루어집니다.

* 무엇이 등장했는지 판별합니다.
* 무엇이 사라졌는지 판별합니다.

API는 **의도적으로** 이 작업을 사용자를 대신해 수행하지 않습니다.

---

### 6️⃣ diff를 이벤트로 해석

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

이 단계에서 사용자는:

* 변화에 의미를 부여합니다.
* 사용자 정의 이벤트 유형을 도입합니다.
* 무엇을 중요하게 볼지 결정합니다.

---

### 7️⃣ 결과 기록

```python
logfile.write(...)
logfile.flush()
```

처리 결과는:

* 저장됩니다.
* 이후로 전달될 수 있습니다.
* 감사(audit)에 사용될 수 있습니다.

---

### 8️⃣ 기준 상태 갱신

```python
prev_positions = current_positions
prev_orders = current_orders
```

이로써 처리 루프가 닫히고 다음 스냅샷을 위해 코드가 준비됩니다.

---

## 저수준 메서드의 역할

**`on_positions_and_pending_orders_tickets()`**:

* ticket ID의 현재 상태를 반환합니다.
* 변화를 분석하지 않습니다.
* 이벤트를 분류하지 않습니다.

**사용자 로직**:

* 상태를 저장합니다.
* diff를 계산합니다.
* 이벤트를 해석합니다.
* 그것으로 무엇을 할지 결정합니다.

---

## 요약

이 메서드는 **상태 기반 로직**을 구축하기 위한 토대입니다.

* 로거
* 감사(audit)
* 알림
* 외부 시스템 동기화

이 메서드는 의도적으로 저수준으로 남아 모든 의미 부여를 사용자에게 위임합니다.
