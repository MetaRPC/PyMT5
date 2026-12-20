## opened_orders_tickets — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `opened_orders_tickets()`를 사용하여 **식별자(ticket ID) 기준으로 트레이딩 계좌 상태의 변화**를 추적하는 방법을 보여줍니다.

상세 정보를 반환하는 `opened_orders()`와 달리, 이 메서드는 **가벼운 변화 모니터링**을 위해 설계되었습니다.

* 새로운 주문이나 포지션의 등장
* 기존 항목의 청산

백그라운드 모니터링과 반응형 로직에 특히 유용합니다.

---

## 메서드 시그니처

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* 필터링 매개변수를 받지 않습니다.
* 식별자(ticket)만 반환합니다.
* 주문이나 포지션에 대한 상세 정보는 포함하지 않습니다.

---

## 🧩 코드 예제 — ticket 기준 변화 모니터링

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] 새 ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] 청산된 ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

이 예제는 트레이딩 상태 변화를 추적하기 위한 간단한 관찰 루프를 구현합니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 이전 상태 저장

```python
previous_tickets = set()
```

* 빠른 비교를 위해 `set`을 사용합니다.
* 이전 반복에서의 ticket을 저장합니다.

---

### 2️⃣ 현재 ticket 목록 가져오기

```python
data = await account.opened_orders_tickets()
```

이 단계에서는:

* 하나의 비동기 호출이 수행됩니다.
* 서버가 다음을 반환합니다.

  * `opened_orders_tickets`
  * `opened_position_tickets`

이들은 숫자 식별자로 이루어진 서로 독립적인 두 개의 목록입니다.

---

### 3️⃣ 주문과 포지션 병합

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

여기서는:

* 목록들을 병합합니다.
* `set`으로 변환합니다.
* 계좌 ticket의 현재 상태가 구성됩니다.

---

### 4️⃣ 상태 비교

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

표준적인 집합 연산 로직을 사용합니다.

* `new` — 마지막 조회 이후 등장한 ticket
* `closed` — 사라진 ticket

---

### 5️⃣ 변화에 반응하기

```python
for ticket in new:
    print(f"[+] 새 ticket: #{ticket}")
```

사용자 코드는:

* 어떻게 반응할지 스스로 결정합니다.
* 로그를 남기거나, UI를 갱신하거나, 로직을 트리거할 수 있습니다.

API 메서드는 변화를 해석하지 않습니다.

---

### 6️⃣ 상태 갱신

```python
previous_tickets = current_tickets
```

다음 루프 반복을 위해 현재 상태를 저장합니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`opened_orders_tickets()`**:

* 주문과 포지션의 식별자만 반환합니다.
* 가격, 볼륨, 수익은 포함하지 않습니다.
* 시간 경과에 따른 변화를 추적하지 않습니다.

**`monitor_tickets()`**:

* 폴링 루프를 구현합니다.
* 상태를 비교합니다.
* 무엇이 등장하고 무엇이 사라졌는지 판별합니다.
* 의사 결정을 수행합니다.

---

## 요약

이 예제는 **가벼운 상태 모니터링** 패턴을 보여줍니다.

> **식별자 가져오기 → 상태 비교 → 변화에 반응**

`opened_orders_tickets()` 메서드는 변화를 추적하기 위한 최소한의 데이터 집합을 제공하며, 모든 모니터링과 해석 로직은 사용자 코드 측에서 구현됩니다.
