## order_modify — 동작 방식

---

## 📌 개요

이 예제는 저수준 메서드 `order_modify()`를 사용하여 **이미 존재하는 주문의 파라미터를 수정**하는 방법, 구체적으로는 **대기 주문의 진입 가격을 변경**하는 방법을 보여줍니다.

이해해야 할 중요한 점:

* 주문이 **이미 존재합니다**.
* 주문에는 `ticket`이 있습니다.
* 이 메서드는 **새 주문을 생성하지 않습니다**.
* 이 메서드는 **포지션을 개설하지 않습니다**.

이 메서드는 이전에 넣어 둔 주문을 현재 시장 상황에 맞게 조정해야 할 때 사용합니다.

---

## 메서드 시그니처

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

핵심 포인트:

* 이 메서드는 비동기입니다.
* 실제 트레이딩 동작을 실행합니다.
* `ticket`으로 기존 주문을 대상으로 동작합니다.
* **명시적으로 지정된 파라미터만** 수정합니다.

---

## 🧩 코드 예제 — 대기 주문 가격 수정

```python
# 현재 상품 가격 가져오기
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# 새 가격 계산 (시장가보다 15 pips 아래)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# 주문 수정 요청 구성
request = OrderModifyRequest(
    ticket=789012,      # 기존 대기 주문의 ticket
    stop_loss=0,        # SL 변경 안 함
    take_profit=0,      # TP 변경 안 함
    price=new_price     # 새 진입 가격
)

result = await account.order_modify(request)
```

---

## 🟢 자세한 설명

---

### 1️⃣ 현재 시장 가격 가져오기

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

이 단계에서는:

* 심볼의 마지막 tick을 요청합니다.
* 현재 Bid 가격을 사용합니다.
* API는 트레이딩 로직 없이 시장 데이터만 반환합니다.

이 가격은 새 주문 가격을 계산하는 기준으로 사용됩니다.

---

### 2️⃣ 대기 주문의 새 가격 계산

```python
new_price = current_bid - (15 * pip_size)
```

이것은 사용자 트레이딩 로직입니다.

* 주문을 현재 가격 아래로 이동시킵니다.
* BUY LIMIT의 전형적인 시나리오입니다.
* 이동 폭(15 pips)은 전략에서 설정합니다.

API는 이 단계에 관여하지 않습니다.

---

### 3️⃣ OrderModifyRequest 구성

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

핵심 포인트:

* `ticket` — 수정할 주문의 식별자
* **`price` 파라미터만 변경됩니다**.
* SL과 TP 파라미터는 변경하지 않음이 명시적으로 표시됩니다.

`order_modify()` 메서드는 어떤 가정도 하지 않으며, 전달되지 않은 파라미터는 변경하지 않습니다.

---

### 4️⃣ 수정 명령 전송

```python
result = await account.order_modify(request)
```

이 단계에서는:

* 트레이딩 명령이 서버로 전송됩니다.
* 서버가 새 가격의 유효성을 확인합니다.
* 브로커 제한과 거래 규칙이 고려됩니다.

주문이 수정되거나 작업이 거부됩니다.

---

### 5️⃣ 작업 결과

응답에는 다음이 포함됩니다.

* 작업 실행 코드
* 결과 설명
* 갱신된 주문 정보

결과는 사용자 코드가 **반드시 확인해야** 합니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`order_modify()`**:

* 주문 수정 요청을 받습니다.
* 서버에서 변경을 적용하려 시도합니다.
* 기술적인 결과를 반환합니다.
* 트레이딩 로직을 계산하지 않습니다.

**사용자 코드**:

* 언제, 왜 주문을 변경할지 결정합니다.
* 새 가격을 계산합니다.
* 수정할 파라미터를 선택합니다.
* 작업 결과를 분석합니다.

---

## 요약

`order_modify()` 메서드는 **기존 주문 파라미터의 정밀한 수정**에 사용됩니다.

올바른 사용 패턴:

> **시장 데이터 가져오기 → 새 파라미터 계산 → 수정 전송 → 결과 확인**

이것은 자동 트레이딩 전략에서 대기 주문을 동적으로 관리하기 위한 핵심 도구입니다.
