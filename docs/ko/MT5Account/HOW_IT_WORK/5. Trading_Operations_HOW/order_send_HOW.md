## order_send — 동작 방식

---

## 📌 개요

이 예제는 저수준 메서드 `order_send()`를 사용하여 결과 처리와 재시도 로직을 포함해 **트레이딩 주문을 실제로 서버에 전송**하는 방법을 보여줍니다.

`order_send()` 메서드는 전체 트레이딩 체인의 핵심 지점입니다.

* 이 메서드 전에 계산과 확인이 수행됩니다.
* 이 메서드 후에 계좌 상태가 변경될 수 있습니다.

트레이딩 결정이 동작으로 바뀌는 지점이 바로 여기입니다.

---

## 메서드 시그니처

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

핵심 포인트:

* 이 메서드는 비동기입니다.
* 실제 트레이딩 작업을 실행합니다.
* 주문을 서버로 전송합니다.
* 실행 결과를 반환합니다.

---

## 🧩 코드 예제 — 재시도 로직을 포함한 주문

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="재시도 포함 주문",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] {attempt}번째 시도에서 주문 실행됨")
        print(f"체결: #{result.deal}, 가격: {result.price}")
        break
    else:
        print(f"[FAILED] 코드: {result.returned_code}")
        print(f"이유: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 자세한 설명

---

### 1️⃣ 트레이딩 요청 구성

```python
request = OrderSendRequest(...)
```

이 단계에서는:

* 완전한 트레이딩 주문이 구성됩니다.
* 필요한 모든 파라미터가 지정됩니다.
* 이 request는 앞으로의 거래를 완전히 설명합니다.

이것은 실제 트레이딩에 사용되는 것과 동일한 객체입니다.

---

### 2️⃣ 서버로 주문 전송

```python
result = await account.order_send(request)
```

각 호출 시:

* request가 트레이딩 서버로 전송됩니다.
* 서버가 주문을 실행하려 시도합니다.
* 실행 결과가 반환됩니다.

중요: 예외가 없다고 해서 **성공을 의미하지는 않습니다**.

---

### 3️⃣ 실행 결과 확인

```python
result.returned_code
```

반환 코드가 작업 결과를 결정합니다.

* `10009` — 주문이 성공적으로 실행됨
* 그 밖의 값 — 거부됨

추가로 서버는 다음을 반환합니다.

* 체결 번호(`deal`)
* 실행 가격(`price`)
* 거부 이유에 대한 텍스트 설명

---

### 4️⃣ 재시도 로직

```python
for attempt in range(...)
```

재시도 로직은 **전적으로 사용자 코드에서** 구현됩니다.

* API는 자동으로 재시도하지 않습니다.
* 사용자가 몇 번 시도할지 결정합니다.
* 시도 사이에 간격을 둡니다.

이를 통해 변화하는 시장 조건에 적응할 수 있습니다.

---

### 5️⃣ 루프 종료

루프는 다음과 같을 때 종료됩니다.

* 주문이 성공적으로 실행되었을 때
* 또는 모든 시도를 소진했을 때

두 경우 모두 사용자 코드는 작업 결과를 정확히 알 수 있습니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`order_send()`**:

* 트레이딩 주문을 전송합니다.
* 서버에서 이를 실행하려 시도합니다.
* 기술적인 결과를 반환합니다.
* 성공을 보장하지 않습니다.
* 시도를 재시도하지 않습니다.

**사용자 코드**:

* 트레이딩 결정을 구성합니다.
* 재시도 전략을 정의합니다.
* 결과를 분석합니다.
* 반복 전송의 리스크를 관리합니다.

---

## 요약

`order_send()` 메서드는 트레이딩 체인의 마지막 단계입니다.

> **계산 → 검증 → 전송 → 결과**

올바른 사용은 항상 다음을 전제로 합니다.

* `returned_code` 확인
* 거부 처리
* 재시도의 의식적인 관리

이 접근 방식은 트레이딩 시스템을 실제 시장 조건에서 견고하고 예측 가능하게 만듭니다.
