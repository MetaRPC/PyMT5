## opened_orders — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `opened_orders()`를 사용하여 **트레이딩 계좌 상태의 현재 스냅샷**을 가져오는 방법을 보여줍니다.

* 대기 주문 목록
* 미결제 포지션 목록

이 메서드는 계좌 모니터링, 트레이딩 상태 표시, 이후 의사 결정에 사용됩니다.

---

## 메서드 시그니처

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* `sort_mode`는 **대기 주문의 정렬 순서에만** 영향을 줍니다.
* 포지션은 정렬 없이 반환됩니다.
* 이 메서드는 집계된 상태 객체 하나를 반환합니다.

---

## 🧩 코드 예제 — 미결제 주문과 포지션 가져오기

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"대기 주문: {len(data.opened_orders)}")
print(f"미결제 포지션: {len(data.position_infos)}")

# 포지션 표시
for pos in data.position_infos:
    print(
        f"포지션 #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# 주문 표시
for order in data.opened_orders:
    print(
        f"주문 #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

이 예제는 추가 필터링이나 변환 없이 결과를 다루는 방법을 보여줍니다.

---

## 🟢 자세한 설명

---

### 1️⃣ opened_orders 메서드 호출

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

이 단계에서는:

* 하나의 비동기 요청이 수행됩니다.
* 서버가 계좌의 현재 트레이딩 상태를 구성합니다.
* 데이터가 하나의 객체로 반환됩니다.

이 객체는 **특정 시점의 상태 스냅샷**을 나타냅니다.

---

### 2️⃣ 결과 구조

응답에는 서로 독립적인 두 개의 목록이 담겨 있습니다.

```python
data.opened_orders     # 대기 주문
data.position_infos    # 미결제 포지션
```

이들은 근본적으로 서로 다른 개체입니다.

* 포지션 — 이미 개설된 거래
* 주문 — 체결을 기다리는 지시

같은 계좌 상태를 반영하기 때문에 함께 반환됩니다.

---

### 3️⃣ 주문과 포지션 개수 세기

```python
len(data.opened_orders)
len(data.position_infos)
```

여기서는:

* 목록은 이미 서버가 구성한 상태입니다.
* 클라이언트는 단순히 요소 개수를 셀 뿐입니다.

이 메서드는 데이터를 필터링하거나 숨기지 않습니다.

---

### 4️⃣ 미결제 포지션 순회

```python
for pos in data.position_infos:
```

포지션 목록의 각 요소에는 다음과 같은 필드 집합이 들어 있습니다.

* `ticket` — 포지션 식별자
* `symbol` — 트레이딩 상품
* `volume` — 포지션 볼륨
* `price_open` — 개설 가격
* `profit` — 현재 수익 또는 손실

사용자 코드는:

* 필요한 필드를 선택합니다.
* 출력을 포맷합니다.
* 무엇을 중요하게 볼지 결정합니다.

---

### 5️⃣ 대기 주문 순회

```python
for order in data.opened_orders:
```

대기 주문은:

* 현재 수익이 없습니다.
* `volume` 대신 `volume_initial`을 사용합니다.
* 포지션과는 별개로 존재합니다.

이는 이 메서드가 왜 서로 다른 두 목록을 반환하는지를 잘 보여줍니다.

---

### 6️⃣ sort_mode 매개변수의 역할

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

중요한 점:

* 정렬은 **대기 주문에만** 적용됩니다.
* 포지션은 정렬되지 않습니다.
* 정렬은 서버 측에서 수행됩니다.

클라이언트는 이미 정렬된 주문 목록을 받습니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`opened_orders()`**:

* 주문과 포지션의 현재 상태를 반환합니다.
* 서버 측에서 데이터를 집계합니다.
* 데이터를 필터링하거나 분석하지 않습니다.
* 트레이딩 결정을 내리지 않습니다.

**사용자 코드**:

* 어떤 필드를 사용할지 결정합니다.
* 데이터를 어떻게 표시할지 결정합니다.
* 다음에 어떤 동작을 수행할지 결정합니다.

---

## 요약

이 예제는 집계형 저수준 메서드를 다루는 기본 패턴을 보여줍니다.

> **상태 스냅샷 가져오기 → 데이터 분석 → 의사 결정**

`opened_orders()` 메서드는 현재 트레이딩 상태를 제공하며, 모든 분석 로직과 이후 동작은 사용자 코드 측에 남습니다.
