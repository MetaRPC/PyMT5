## on_trade — 동작 방식

---

## 📌 개요

`on_trade()`는 **계좌의 모든 트레이딩 이벤트**를 실시간으로 구독하기 위한 저수준 스트리밍 메서드입니다.

다음과 관련된 변화의 통합 스트림을 제공합니다.

* 포지션
* 주문
* 체결

이 메서드는 이벤트를 서로 다른 스트림으로 분리하지 않으며 비즈니스 로직을 수행하지 않습니다. 오직 **트레이딩 상태 변화의 사실만 기록**하고, 해석과 반응은 전적으로 사용자 측에 맡깁니다.

이 예제에서 `on_trade()`는 모든 종류의 트레이딩 이벤트를 추적하고 표시하는 **범용 트레이딩 로거**로 사용됩니다.

---

## 메서드 시그니처

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

주요 특징:

* 비동기 스트리밍 메서드(`async for`)
* 계좌의 트레이딩 이벤트 스트림을 반환합니다.
* 포지션, 주문, 체결을 결합합니다.
* 내장된 타임아웃이 없습니다.
* `cancellation_event`나 외부 중단을 통해 중지할 수 있습니다.

---

## 🧩 코드 예제 — 트레이딩 이벤트 로거

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | 인덱스: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | 인덱스: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | 인덱스: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | 인덱스: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | 인덱스: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | 인덱스: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- 기록된 전체 이벤트: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\n로거 중지. 전체 이벤트: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 자세한 설명

---

### 1️⃣ 트레이딩 이벤트 구독

```python
async for trade_data in account.on_trade():
```

트레이딩 변화 스트림에 대한 구독이 생성됩니다.

* 서버가 모든 트레이딩 이벤트에 대한 갱신을 보냅니다.
* 스트림이 연속적으로 동작합니다.
* 각 반복은 단일 이벤트가 아니라 **변화의 배치**입니다.

---

### 2️⃣ 이벤트 컨테이너 `event_data`

```python
event = trade_data.event_data
```

`event_data`는 유형별로 그룹화된 변화 목록을 포함합니다.

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

각 목록은 비어 있을 수도, 여러 요소를 포함할 수도 있습니다.

---

### 3️⃣ 이벤트를 목록으로 처리

```python
for pos in event.new_positions:
```

하나의 트레이딩 갱신에 **동일한 유형의 이벤트가 여러 개** 포함될 수 있습니다.

따라서:

* 처리는 항상 루프를 통해 수행합니다.
* 갱신당 객체가 하나라고 가정할 수 없습니다.
* 코드가 높은 트레이딩 활동에도 견고합니다.

---

### 4️⃣ 이벤트 사실 로깅

감지된 각 이벤트에 대해:

* 로컬 시간이 기록됩니다.
* 이벤트 카운터가 증가합니다.
* 이벤트 유형과 그 인덱스가 표시됩니다.

로그 예시:

```
[2026-02-05 12:01:22] NEW_POSITION | 인덱스: 123456
```

---

### 5️⃣ 이벤트 카운터

```python
event_count += 1
```

카운터는 다음에 사용됩니다.

* 스트림 활동 모니터링
* 디버깅 통계
* 주기적인 로거 상태 출력

```python
if event_count % 10 == 0:
```

10개 이벤트마다 중간 요약이 표시됩니다.

---

### 6️⃣ 스트림 종료

이 예제에서 스트림은 무한한 것으로 간주됩니다.

* 종료는 수동으로 수행합니다(`Ctrl+C`).
* `KeyboardInterrupt`를 명시적으로 포착합니다.
* connection을 올바르게 닫습니다.

---

## 최종 책임 모델

**`on_trade()`**:

* 트레이딩 이벤트를 전달합니다.
* 포지션, 주문, 체결을 결합합니다.
* 변화를 해석하지 않습니다.
* 트레이딩 결정을 내리지 않습니다.

**사용자 코드**:

* 어떤 이벤트를 처리할지 선택합니다.
* 반응 또는 로깅 로직을 구현합니다.
* 스트림 수명을 관리합니다.

---

## 요약

이 예제는 통합 트레이딩 이벤트 스트리밍 패턴을 보여줍니다.

**구독 → 트레이딩 이벤트 수신 → 유형별 분류 → 각 범주 처리**

핵심 포인트:

* `on_trade()`는 모든 트레이딩 활동(포지션, 주문, 체결)의 통합 스트림을 전달합니다.
* 각 갱신은 여러 이벤트 유형을 동시에 포함할 수 있습니다.
* 사용자 코드가 다음을 담당합니다.
  * 이벤트 목록(`new_positions`, `disappeared_positions` 등) 순회
  * 이벤트 유형 분류
  * 이벤트 유형별 비즈니스 로직 구현
  * 변화에 대한 로깅 또는 반응

API는 포지션, 주문, 체결을 하나의 스트림으로 결합하는 포괄적인 트레이딩 이벤트 소스로 작동하며, 모든 이벤트 처리와 비즈니스 로직은 전적으로 사용자 측에 남습니다.
