## on_trade_transaction — 동작 방식

---

## 📌 개요

`on_trade_transaction()`은 **원자적 트레이딩 트랜잭션**을 실시간으로 받기 위한 저수준 스트리밍 메서드입니다.

각 트랜잭션은 **하나의 특정 트레이딩 동작이나 상태 전이**를 반영합니다. 예를 들면:

* 주문 등장
* 주문 상태 변경
* 체결
* 청산

집계된 트레이딩 스트림과 달리, 이 메서드는 **감사(audit), 디버깅, 완전한 이벤트 히스토리 복원**을 위해 설계되었습니다.

이 예제에서 `on_trade_transaction()`은 **주문 수명 주기를 추적**하여 `order_ticket`별로 모든 상태를 기록하는 데 사용됩니다.

---

## 메서드 시그니처

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

주요 특징:

* 비동기 스트림(`async for`)
* 원자적 트레이딩 트랜잭션을 반환합니다.
* 이벤트를 집계하지 않습니다.
* 히스토리를 저장하지 않습니다.
* 트레이딩 과정의 상세 분석을 위해 설계되었습니다.

---

## 🧩 코드 예제 — 주문 수명 주기 트래커

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> 상태 목록

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] 주문 #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. 상태: {state['state']}, "
                          f"유형: {state['type']}, "
                          f"가격: {state['price']}")

    except KeyboardInterrupt:
        print("\n수명 주기 트래커 중지...")
        print(f"\n{len(order_states)}개의 주문을 추적함")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 자세한 설명

---

### 1️⃣ 트레이딩 트랜잭션 스트림 구독

```python
async for tx_data in account.on_trade_transaction():
```

저수준 트레이딩 스트림에 대한 구독이 생성됩니다.

* 서버가 각 트레이딩 트랜잭션을 보냅니다.
* 이벤트는 발생하는 대로 도착합니다.
* 스트림은 데이터를 집계하거나 필터링하지 않습니다.

각 루프 반복은 **하나의 원자적 이벤트**입니다.

---

### 2️⃣ 트랜잭션 추출

```python
tx = tx_data.trade_transaction
```

`trade_transaction`은 하나의 트레이딩 동작을 설명하며 다음을 포함합니다.

* 주문 식별자(`order_ticket`)
* 현재 주문 상태(`order_state`)
* 작업 유형
* 가격과 볼륨

이것은 트레이딩 히스토리의 최소 단위입니다.

---

### 3️⃣ 주문 트랜잭션 필터링

```python
if tx.order_ticket > 0:
```

모든 트레이딩 트랜잭션이 주문과 관련되는 것은 아닙니다.

필터링을 통해 다음이 가능합니다.

* 서비스성 및 무관한 이벤트 제외
* 주문 수명 주기에 집중
* 서로 다른 유형의 트레이딩 개체를 섞지 않음

---

### 4️⃣ 주문 히스토리 초기화

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

`order_ticket`이 처음 등장할 때:

* 새 레코드가 생성됩니다.
* 상태 히스토리 수집이 시작됩니다.
* 이후 이벤트가 순차적으로 추가됩니다.

---

### 5️⃣ 주문 상태 기록

```python
order_states[tx.order_ticket].append({...})
```

각 트랜잭션이 수명 주기의 한 단계로 저장됩니다.

* 주문 상태
* 작업 유형
* 체결 파라미터

`on_trade_transaction()` 메서드는 히스토리를 저장하지 않습니다 — 이는 사용자의 책임입니다.

---

### 6️⃣ 수명 주기 재구성

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

새 이벤트가 발생할 때마다 주문 히스토리가 전체로 표시됩니다.

* 전이 순서를 볼 수 있습니다.
* 주문 동작 분석에 편리합니다.
* 진단과 감사(audit)에 유용합니다.

이것은 필수 패턴이 아니라 진단 기법입니다.

---

### 7️⃣ 스트림 종료

이 예제에서 스트림은 무한히 실행됩니다.

* 종료는 수동으로 수행합니다(`Ctrl+C`).
* `KeyboardInterrupt`를 포착합니다.
* connection을 올바르게 닫습니다.

---

## 최종 책임 모델

**`on_trade_transaction()`**:

* 원자적 트레이딩 트랜잭션을 전달합니다.
* 트레이딩 과정의 각 단계를 반영합니다.
* 이벤트를 집계하거나 해석하지 않습니다.
* 히스토리를 저장하지 않습니다.

**사용자 코드**:

* 트랜잭션을 그룹화합니다.
* 수명 주기를 재구성합니다.
* 감사(audit)와 분석을 수행합니다.
* 진단 도구를 구축합니다.

---

## 요약

이 예제는 트랜잭션 수준의 이벤트 소싱 패턴을 보여줍니다.

**구독 → 원자적 이벤트 수신 → 개체별 그룹화 → 수명 주기 재구성**

핵심 포인트:

* `on_trade_transaction()`은 집계된 상태가 아니라 원자적 트레이딩 이벤트를 전달합니다.
* 각 이벤트는 트레이딩 과정의 한 단계를 나타냅니다.
* 사용자 코드가 다음을 담당합니다.
  * 이벤트 그룹화(`order_ticket` 기준)
  * 그 순서 보존
  * 상위 수준의 의미 재구성(주문 수명 주기)

API는 순수하게 사실의 소스로서 작동하며, 모든 해석, 히스토리 구축, 분석은 전적으로 사용자 측에 남습니다.
