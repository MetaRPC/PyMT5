## order_calc_profit — 동작 방식

---

## 📌 개요

이 예제는 저수준 메서드 `order_calc_profit()`을 사용하여 **거래를 실행하기 전에 잠재적 수익 또는 손실을 계산**하는 방법을 보여줍니다.

중요: 이 예제에서는 **어떤 트레이딩 작업도 수행되지 않습니다**. 이 메서드는 오로지 계산을 위해서만, 즉 동작이 아니라 계산기로서 사용됩니다.

이 예제의 주요 과제:

> 포지션을 개설하기 전에 거래의 타당성을 평가하기 위해 risk/reward 비율을 계산하기.

---

## 메서드 시그니처

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

핵심 포인트:

* 이 메서드는 비동기입니다.
* 거래를 개설하지 않습니다.
* 자금을 예약하지 않습니다.
* 계좌 상태를 변경하지 않습니다.
* 계산된 수익/손실 값만 반환합니다.

---

## 🧩 코드 예제 — Risk/Reward 계산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # 50 pips SL
        take_profit = 1.10100  # 100 pips TP

        # 잠재적 손실 계산 (SL 도달 시)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # 잠재적 수익 계산 (TP 도달 시)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD 분석]")
        print(f"  진입: {entry}")
        print(f"  SL: {stop_loss} (리스크: ${risk:.2f})")
        print(f"  TP: {take_profit} (보상: ${reward:.2f})")
        print(f"  R:R 비율: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 자세한 설명

---

### 1️⃣ 연결 및 설정

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

이 단계에서는:

* 연결 자격 증명으로 MT5Account 인스턴스를 생성합니다.
* gRPC를 통해 MetaTrader 5 터미널에 대한 연결이 수립됩니다.
* 초기화를 위해 기준 차트 심볼을 지정합니다.

이것은 모든 작업 전에 필요한 표준 연결 절차입니다.

---

### 2️⃣ 거래 파라미터 정의

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

여기서는:

* 진입 가격을 정의합니다(계획된 개설 가격).
* stop loss 레벨을 진입가보다 50 pips 아래로 설정합니다.
* take profit 레벨을 진입가보다 100 pips 위로 설정합니다.

이들은 계획을 위한 **가상의 값**입니다. 아직 어떤 거래도 개설되지 않습니다.

---

### 3️⃣ 잠재적 손실(Risk) 계산

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

이해해야 할 중요한 점:

* 거래는 **개설되지 않습니다**.
* stop loss에 도달하면 어떻게 될지를 계산합니다.
* `open_price=entry`와 `close_price=stop_loss`는 최악의 시나리오를 시뮬레이션합니다.
* 손실은 음수 값을 반환하므로 `abs()`를 사용합니다.

이 request는 실제 작업이 아니라 *계획된* 작업을 설명합니다.

---

### 4️⃣ 잠재적 수익(Reward) 계산

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

이 단계에서는:

* take profit에 도달할 경우의 수익을 서버가 계산합니다.
* 동일한 거래 파라미터(심볼, 볼륨, 주문 유형)를 사용합니다.
* `close_price`만 다릅니다 — 이번에는 take profit 레벨입니다.
* 결과는 잠재적 이익을 나타내는 양수 값입니다.

이 과정에서 계좌 상태는 전혀 변경되지 않습니다.

---

### 5️⃣ Risk/Reward 비율 계산

```python
rr_ratio = reward / risk
```

여기서 사용자 코드는:

* 잠재적 보상을 잠재적 리스크로 나눕니다.
* Risk/Reward 비율을 산출합니다.
* 예: reward=$100이고 risk=$50이면 R:R = 2.0(또는 1:2)

API는 이 단계에 관여하지 않습니다 — 순수한 비즈니스 로직입니다.

---

### 6️⃣ 결과 표시

```python
print(f"[RISK/REWARD 분석]")
print(f"  진입: {entry}")
print(f"  SL: {stop_loss} (리스크: ${risk:.2f})")
print(f"  TP: {take_profit} (보상: ${reward:.2f})")
print(f"  R:R 비율: 1:{rr_ratio:.2f}")
```

출력 예시:

```
[RISK/REWARD 분석]
  진입: 1.1
  SL: 1.0995 (리스크: $50.00)
  TP: 1.101 (보상: $100.00)
  R:R 비율: 1:2.00
```

이는 트레이더에게 $1을 리스크로 감수할 때마다 $2를 얻을 수 있음을 보여줍니다 — 유리한 1:2 risk/reward 비율입니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`order_calc_profit()`**:

* 서버 측에서 수익 계산을 수행합니다.
* 심볼 속성, lot 크기, 가격 변동을 고려합니다.
* 아무것도 개설하지 않습니다.
* 계좌에 영향을 주지 않습니다.

**사용자 코드**:

* 진입, stop loss, take profit 레벨을 정의합니다.
* 두 번의 계산(risk와 reward)을 수행합니다.
* 결과를 해석합니다.
* R:R 비율을 바탕으로 트레이딩 결정을 내립니다.

---

## 요약

이 예제는 전문적인 트레이딩 패턴을 보여줍니다.

> **거래 계획 → 리스크 계산 → 보상 계산 → 비율 평가 → 의사 결정**

`order_calc_profit()` 메서드는 바로 계획 단계를 위한 것이며, 거래를 연 후가 아니라 **거래를 열기 전에** 사용해야 합니다.

이 메서드는 계좌 상태를 위험에 빠뜨리지 않고 정보에 기반한 결정을 내릴 수 있게 해줍니다.

**전형적인 사용 사례:**

* 거래 진입 전 risk/reward 비율 계산
* 거래 설정이 자신의 트레이딩 규칙(예: 최소 1:2 R:R)을 충족하는지 판별
* 서로 다른 lot 크기에 대한 pip 값 계산
* 서로 다른 심볼 간 수익성 비교
* 예상 수익/손실을 바탕으로 한 청산 전략 수립
