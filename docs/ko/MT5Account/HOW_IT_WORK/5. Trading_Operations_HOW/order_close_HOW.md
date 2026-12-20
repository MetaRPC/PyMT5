## order_close — 동작 방식

---

## 📌 개요

이 예제는 저수준 메서드 `order_close()`를 사용하여 **이미 열려 있는 트레이딩 포지션을 실제로 청산**하는 방법을 보여줍니다.

계산 및 검증 메서드와 달리, `order_close()`는 다음을 수행하는 **실제 트레이딩 작업**을 시작합니다.

* 계좌 상태를 변경합니다.
* 포지션을 청산합니다.
* 재무 결과를 확정합니다.

이 메서드는 포지션이 이미 존재하고 그 `ticket`을 알고 있을 때 사용합니다.

---

## 메서드 시그니처

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

핵심 포인트:

* 이 메서드는 비동기입니다.
* 트레이딩 작업을 실행합니다.
* 특정 ticket을 대상으로 동작합니다.
* 실행 결과를 반환합니다.

---

## 🧩 코드 예제 — 포지션 전체 청산

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = 포지션 완전 청산
    slippage=20      # 허용 가능한 최대 slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] 포지션 청산됨")
else:
    print(f"[FAILED] 코드: {result.returned_code}")
    print(f"설명: {result.returned_code_description}")
```

---

## 🟢 자세한 설명

---

### 1️⃣ 포지션 Ticket 지정

```python
ticket=123456
```

ticket은 포지션을 고유하게 식별합니다.

* 이 메서드는 포지션을 자동으로 찾지 않습니다.
* 사전에 존재 여부를 확인하지 않습니다.
* ticket 정확성에 대한 책임은 사용자에게 있습니다.

ticket이 올바르지 않으면 — 서버가 error를 반환합니다.

---

### 2️⃣ `volume = 0`을 통한 포지션 전체 청산

```python
volume=0
```

이 파라미터의 특징:

* `0`은 **포지션 완전 청산**을 의미합니다.
* 서버가 현재 포지션 볼륨을 스스로 판별합니다.
* 실제 크기를 알 필요가 없습니다.

`volume > 0`을 지정하면 **부분 청산**이 실행됩니다.

---

### 3️⃣ Slippage 제어

```python
slippage=20
```

이 파라미터가 설정하는 것:

* 허용 가능한 최대 가격 편차
* 불리한 체결에 대한 보호
* API 로직이 아니라 거래 제약

가격이 허용 범위를 벗어나 움직이면 — 청산이 거부될 수 있습니다.

---

### 4️⃣ 트레이딩 작업 실행

```python
result = await account.order_close(request)
```

이 단계에서는:

* 트레이딩 명령이 서버로 전송됩니다.
* 포지션을 시장가로 청산하려는 시도가 이루어집니다.
* 계좌 상태가 변경될 수 있습니다.

이는 트레이딩 결과에 영향을 준다는 의미에서 **안전하지 않은 작업**입니다.

---

### 5️⃣ 실행 결과 확인

```python
result.returned_code
```

반환 코드가 작업 결과를 결정합니다.

* `10009` — 성공적으로 실행됨
* 그 밖의 값 — 거부됨

추가로 거부 이유에 대한 텍스트 설명이 반환됩니다.

결과를 확인하는 것은 이 메서드를 올바르게 사용하기 위한 필수 부분입니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`order_close()`**:

* 포지션 청산 명령을 전송합니다.
* 서버에서 이를 실행하려 시도합니다.
* 기술적인 결과를 반환합니다.

**사용자 코드**:

* 청산할 포지션을 선택합니다.
* 청산 볼륨을 결정합니다.
* 허용 가능한 slippage를 설정합니다.
* 결과를 분석합니다.
* 이후 결정을 내립니다.

---

## 요약

`order_close()` 메서드는 **명시적이고 제어된 포지션 청산**에 사용됩니다.

올바른 사용 패턴:

> **request 구성 → 전송 → 결과 확인 → 이후 동작**

이것은 자동 트레이딩 시스템, 리스크 관리, 시장 청산 전략을 위한 기본 구성 요소입니다.
