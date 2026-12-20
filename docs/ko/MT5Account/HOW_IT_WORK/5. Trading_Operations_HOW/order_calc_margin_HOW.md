## order_calc_margin — 동작 방식

---

## 📌 개요

이 예제는 저수준 메서드 `order_calc_margin()`을 사용하여 **지정된 리스크를 기준으로 허용 가능한 포지션 크기를 추정**하는 방법을 보여줍니다.

중요: 이 예제에서는 **어떤 트레이딩 작업도 수행되지 않습니다**. 이 메서드는 오로지 계산을 위해서만, 즉 동작이 아니라 계산기로서 사용됩니다.

이 예제의 주요 과제:

> 지정된 계좌 리스크를 초과하지 않고 어느 정도의 포지션 볼륨을 개설할 수 있는지 이해하기.

---

## 메서드 시그니처

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

핵심 포인트:

* 이 메서드는 비동기입니다.
* 거래를 개설하지 않습니다.
* 자금을 예약하지 않습니다.
* 계좌 상태를 변경하지 않습니다.
* 계산된 증거금 값만 반환합니다.

---

## 🧩 코드 예제 — 리스크 기반 포지션 사이징

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """리스크 비율을 기준으로 포지션 크기를 계산합니다"""

    # 계좌 요약 정보 가져오기
    summary = await account.account_summary()

    # 허용 가능한 최대 리스크(금액)
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"{symbol}에 대한 리스크 기반 포지션 사이징:")
    print(f"  계좌 잔고: ${summary.account_balance:,.2f}")
    print(f"  리스크: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # 몇 가지 가능한 볼륨 확인
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'볼륨':<10} {'증거금':<15} {'잔고 대비 %':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # 계산용 가격
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 자세한 설명

---

### 1️⃣ 계좌 잔고 가져오기

```python
summary = await account.account_summary()
```

이 단계에서는:

* 현재 계좌 잔고를 가져옵니다.
* 이를 리스크 계산의 기준으로 사용합니다.

이것은 거래와 무관한 원본 데이터입니다.

---

### 2️⃣ 리스크를 백분율에서 금액으로 변환

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

예:

* 잔고 = $10,000
* 리스크 = 2%
* 허용 가능한 리스크 = $200

이것은 API의 일부가 아니라 **순수한 사용자 비즈니스 로직**입니다.

---

### 3️⃣ 가상 거래 구성

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

이해해야 할 중요한 점:

* 거래는 **개설되지 않습니다**.
* 파라미터는 오직 계산에만 사용됩니다.
* `open_price`는 임의의 값일 수 있습니다.

이 request는 실제 작업이 아니라 *계획된* 작업을 설명합니다.

---

### 4️⃣ 필요한 증거금 계산

```python
result = await account.order_calc_margin(request)
```

이 단계에서는:

* 서버가 증거금을 계산합니다.
* 계좌 설정, 심볼, 주문 유형이 고려됩니다.
* 단일 숫자 — `result.margin` — 이 반환됩니다.

이 과정에서 계좌 상태는 전혀 변경되지 않습니다.

---

### 5️⃣ 허용 가능한 리스크와 비교

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

여기서 사용자 코드는:

* 계산된 증거금을 허용 가능한 리스크와 비교합니다.
* 이 볼륨이 허용 가능한지 결정합니다.

API는 이 단계에 관여하지 않습니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`order_calc_margin()`**:

* 서버 측에서 증거금 계산을 수행합니다.
* 아무것도 개설하지 않습니다.
* 계좌에 영향을 주지 않습니다.

**사용자 코드**:

* 리스크를 정의합니다.
* 볼륨을 선택합니다.
* 결과를 해석합니다.
* 트레이딩 결정을 내립니다.

---

## 요약

이 예제는 안전하고 올바른 패턴을 보여줍니다.

> **거래 계획 → 증거금 계산 → 리스크 평가 → 의사 결정**

`order_calc_margin()` 메서드는 바로 계획 단계를 위한 것이며, 거래를 연 후가 아니라 **거래를 열기 전에** 사용해야 합니다.

이 메서드는 계좌 상태를 위험에 빠뜨리지 않고 정보에 기반한 결정을 내릴 수 있게 해줍니다.
