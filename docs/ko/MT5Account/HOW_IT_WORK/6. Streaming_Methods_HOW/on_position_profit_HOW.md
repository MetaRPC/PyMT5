## on_position_profit — 동작 방식

---

## 📌 개요

이 예제는 저수준 스트리밍 메서드 `on_position_profit()`을 사용하여 **미결제 포지션의 수익 변화에 실시간으로 반응**하고, 지정된 조건이 충족되면 자동 트레이딩 동작을 실행하는 방법을 보여줍니다.

이 경우 논리적 take-profit이 구현됩니다.

> 포지션 수익이 지정된 값에 도달하면 — 포지션이 자동으로 청산됩니다.

중요: 이것은 **서버 측 TP가 아니라**, 갱신 스트림 위에 구축된 사용자 로직입니다.

---

## 메서드 시그니처

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

핵심 포인트:

* 이 메서드는 비동기이며 스트리밍입니다(`async for`).
* 일회성 호출이 아니라 시간에 걸쳐 동작합니다.
* 완전한 상태 스냅샷이 아니라 **갱신**을 반환합니다.
* 트레이딩 결정을 내리지 않습니다.

---

## 🧩 코드 예제 — 수익 목표 도달 시 자동 take-profit

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="자동 TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] 포지션 #{pos.ticket} 청산됨")
            else:
                print(f"[FAILED] 코드: {result.returned_code}")
                print(f"설명: {result.returned_code_description}")
```

---

## 🟢 자세한 설명

---

### 1️⃣ 수익 갱신 스트림 구독

```python
async for update in account.on_position_profit(...):
```

이 단계에서는:

* 수익 갱신에 대한 구독이 생성됩니다.
* 서버가 주기적으로 데이터를 보냅니다.
* 명시적으로 중지할 때까지 루프가 실행됩니다.

이것은 일반적인 요청이 아니라 **스트림**입니다.

---

### 2️⃣ 갱신 간격

```python
interval_ms=500
```

이 파라미터가 설정하는 것:

* 서버 폴링 주기
* 신선도와 부하 사이의 균형

이 메서드는 "시장 이벤트"가 아니라 지정된 간격으로 동작합니다.

---

### 3️⃣ 빈 갱신 필터링

```python
ignore_empty=True
```

활성화하면:

* 변화가 없는 프레임은 건너뜁니다.
* 사용자 코드는 의미 있는 이벤트만 받습니다.

이는 처리를 단순화하고 노이즈를 줄여 줍니다.

---

### 4️⃣ 변경된 포지션만 다루기

```python
for pos in update.updated_positions:
```

중요:

* 모든 포지션이 매 갱신마다 오는 것은 아닙니다.
* 수익이 변경된 포지션만 옵니다.
* 이것은 전형적인 이벤트 기반 패턴입니다.

---

### 5️⃣ 사용자 조건 확인

```python
if pos.profit >= target_profit:
```

여기서 **사용자 비즈니스 로직**이 실행됩니다.

* API는 목표 수익이 무엇인지 알지 못합니다.
* API는 값을 비교하지 않습니다.
* API는 사실만 보고합니다.

---

### 6️⃣ 트레이딩 동작 시작

```python
result = await account.order_close(close_req)
```

조건이 충족되면:

* 포지션 청산 명령이 전송됩니다.
* 계좌 상태가 변경될 수 있습니다.
* 실제 트레이딩 작업이 실행됩니다.

---

### 7️⃣ 청산 결과 확인

```python
if result.returned_code == 10009:
```

자동 청산이라도:

* 기본적으로 성공으로 간주되지 않습니다.
* 결과 검증이 필요합니다(코드 10009 = 성공적으로 실행됨).
* 서버가 거부할 수 있습니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`on_position_profit()`**:

* 수익 갱신 스트림을 공급합니다.
* 결정을 내리지 않습니다.
* 포지션을 청산하지 않습니다.

**`order_close()`**:

* 트레이딩 동작을 실행합니다.
* 포지션을 청산하려 시도합니다.
* 결과를 반환합니다.

**사용자 코드**:

* 목표 수익을 설정합니다.
* 청산 결정을 내립니다.
* 이벤트와 동작을 연결합니다.

---

## 아키텍처 패턴

이 예제는 근본적인 패턴을 보여줍니다.

> **스트림 → 조건 → 동작**

또는 트레이딩 전략 용어로:

> **관찰 → 트리거 → 실행**

---

## 요약

`on_position_profit()` 메서드는 **반응형 포지션 상태 제어**를 위해 설계되었습니다.

이를 통해 사용자 정의 관리 전략을 구축할 수 있습니다.

* take-profit
* trailing 로직
* 리스크 기반 청산

그러면서도 이 메서드는 의사 결정 메커니즘이 아니라 엄격하게 저수준 데이터 소스로만 남습니다.
