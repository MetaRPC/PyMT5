## order_check — 동작 방식

---

## 📌 개요

이 예제는 저수준 메서드 `order_check()`를 사용하여 거래 요청을 실제로 서버에 전송하기 전에 **그 실행 가능성을 검증**하는 방법을 보여줍니다.

이 메서드는 *거래 전 검증(pre-trade validation)* 단계에서 사용되며, 핵심 질문에 답합니다.

> "서버가 현재 조건에서 지금 이러한 거래를 받아들일까?"

중요: `order_check()`는 **거래를 개설하지 않으며** **계좌 상태를 변경하지 않습니다**. 오로지 검증을 위해서만 사용됩니다.

---

## 메서드 시그니처

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

핵심 포인트:

* 이 메서드는 비동기입니다.
* 거의 완전한 거래 요청을 받습니다.
* 서버 측 검증을 수행합니다.
* 주문을 생성하지 않으며 자금을 예약하지 않습니다.

---

## 🧩 코드 예제 — 여러 볼륨 확인

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("EURUSD BUY에 대한 볼륨 확인 중:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"증거금: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"여유 증거금: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 자세한 설명

---

### 1️⃣ 잠재적 볼륨 순회

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

여기서 사용자 코드는:

* 가능한 포지션 크기를 정의합니다.
* 어떤 것이 허용 가능한지 미리 알지 못합니다.
* `order_check()`를 검증 도구로 사용합니다.

---

### 2️⃣ 거래 요청 구성

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

중요:

* 요청 구조는 실제 주문과 동일합니다.
* 결정적으로 중요한 모든 파라미터가 설정됩니다.
* 이것은 실제 거래가 아니라 *계획된* 거래입니다.

---

### 3️⃣ 서버 측 주문 검증

```python
result = await account.order_check(request)
```

이 단계에서 서버는 다음을 확인합니다.

* 파라미터 정확성
* 자금 충분성
* 브로커의 거래 제한
* 현재 시장 조건
* 실행 가능성(filling, deviation)

계좌 상태 변경은 전혀 일어나지 않습니다.

---

### 4️⃣ 검증 결과 분석

```python
result.mql_trade_check_result.returned_code
```

해석:

* `0` — 주문을 실행할 수 있음
* 0이 아닌 값 — 주문이 거부됨

추가로 반환되는 것:

* 계산된 증거금
* 거래 후 여유 증거금
* 거부 이유를 설명하는 텍스트 comment

---

### 5️⃣ 허용 가능한 볼륨 범위 식별

볼륨을 순회하면서 사용자 코드는:

* 허용 가능한 최대 볼륨을 찾습니다.
* 어디서부터 거부가 시작되는지 봅니다.
* 제한의 정확한 이유를 얻습니다.

이것은 실제 거래 직전의 마지막 단계입니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`order_check()`**:

* 서버에서 거래 요청을 검증합니다.
* 기술적인 검증 결과를 반환합니다.
* 트레이딩 결정을 내리지 않습니다.

**사용자 코드**:

* 거래 파라미터를 구성합니다.
* 볼륨을 순회합니다.
* 결과를 해석합니다.
* 주문을 전송할지 결정합니다.

---

## 요약

이 예제는 거래 전 마지막 안전 단계를 보여줍니다.

> **실행 가능성 확인 → 결과 분석 → 의사 결정**

`order_check()` 메서드는 엄격한 거래 전 검증을 위해 설계되었으며, 특히 볼륨을 동적으로 선택할 때와 자동 트레이딩에서 **`order_send()` 이전에** 사용해야 합니다.
