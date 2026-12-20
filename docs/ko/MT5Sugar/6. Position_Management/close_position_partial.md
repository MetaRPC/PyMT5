# 포지션 부분 종료 (`close_position_partial`)

> **Sugar 메서드:** 지정한 볼륨만큼 포지션의 일부를 종료합니다.

**API 정보:**

* **메서드:** `sugar.close_position_partial(ticket, volume)`
* **반환값:** 부분 종료가 성공하면 `True`, 그렇지 않으면 `False`
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 예 | - | 포지션 티켓 번호 |
| `volume` | `float` | 예 | - | 종료할 볼륨 (포지션 볼륨보다 작아야 함) |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `bool` | 부분 종료가 성공하면 (return_code == 10009) `True`, 그렇지 않으면 `False` |

**예외 발생:**

- 포지션을 찾을 수 없으면 `ValueError`
- volume >= 포지션 볼륨이면 `ValueError`

---

## 🏛️ 핵심 사항

**기능:**

- 열린 포지션의 지정된 볼륨을 종료합니다
- 남은 볼륨은 원래 포지션으로 유지됩니다
- 지정된 볼륨에 대해 반대 방향 시장가 주문을 생성합니다
- 원래 포지션 티켓은 줄어든 볼륨으로 유지됩니다

**주요 동작:**

- 볼륨은 포지션 볼륨보다 작아야 합니다
- BUY 포지션: BID 가격의 SELL로 종료
- SELL 포지션: ASK 가격의 BUY로 종료
- 남은 포지션은 동일한 티켓 번호를 유지합니다
- 기본 슬리피지 10 points를 사용합니다

---

## ⚡ 내부 동작

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 일치하는 티켓을 찾기 위해 모든 포지션을 가져옵니다
2. 포지션을 찾을 수 없으면 ValueError를 발생시킵니다
3. volume < position.volume을 검증합니다 (>= 이면 발생)
4. 반대 방향 주문 유형을 결정합니다 (BUY→SELL, SELL→BUY)
5. 현재 tick 가격을 가져옵니다 (SELL은 BID, BUY는 ASK)
6. 반대 방향 작업과 부분 볼륨으로 OrderSendRequest를 생성합니다
7. Service.place_order()를 통해 주문을 보냅니다
8. returned_code == 10009이면 True를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `close_position_partial()`을 사용하세요:**

- 목표가에서 부분 수익을 실현할 때
- 포지션에서 점진적으로 빠져나올 때
- 포지션은 유지하면서 익스포저를 줄일 때
- 단계별 청산 전략을 구현할 때

**사용하지 말아야 할 경우:**

- 포지션 전체를 종료하려 할 때 (`close_position()` 사용)
- 볼륨이 포지션 볼륨과 같거나 클 때
- 포지션이 이미 종료된 경우

---

## 🔗 예제

### 예제 1: 절반 수익 실현

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.1 lot 포지션 열기
    ticket = await sugar.buy_market(volume=0.10)
    print(f"포지션 열림: #{ticket}, 0.10 lots")

    # 수익 대기 (단순화)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # 포지션의 절반 종료
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("0.05 lots 종료됨, 0.05 lots 남음")
    else:
        print("부분 종료 실패")

```

### 예제 2: 단계별 청산 전략

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.3 lot 포지션 열기
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"포지션: #{ticket}, 0.30 lots @ {entry_price}")

    # 3단계로 청산
    targets = [
        (entry_price + 0.0030, 0.10, "목표 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "목표 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "목표 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # 가격이 목표에 도달할 때까지 대기
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - {close_volume} lots 종료됨")
                    break

            await asyncio.sleep(5)

    print("모든 목표 도달, 포지션 완전 종료")

```

### 예제 3: 수익 시 리스크 축소

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 포지션 열기
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # 50 pips 수익 시 75% 종료, 25%는 유지
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 0.15 lots (75%) 종료, 0.05 lots (25%) 유지
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("75% 종료, 트레일링 스톱과 함께 25% 유지")

                # 남은 0.05 lots를 손익분기점으로 이동
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## 흔한 실수

**실수 1: 볼륨이 너무 큼**
```python
# 포지션에 0.10 lots가 있음
ticket = await sugar.buy_market(volume=0.10)

# 오류: 0.10 이상은 종료할 수 없음
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**해결책:** 항상 포지션 볼륨보다 작게 종료하세요
```python
# 전체가 아닌 일부 종료
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**실수 2: 남은 볼륨을 추적하지 않음**
```python
# 0.10 lots 열기
ticket = await sugar.buy_market(volume=0.10)

# 0.05 lots 종료
await sugar.close_position_partial(ticket, volume=0.05)

# 오류: 0.06을 종료할 수 없음 (0.05만 남음)
await sugar.close_position_partial(ticket, volume=0.06)
```

**해결책:** 남은 볼륨을 추적하거나 확인하세요
```python
# 종료 전 포지션 볼륨 확인
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"남은 볼륨: {remaining}")

        # 남은 만큼만 종료
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**실수 3: 여러 번의 부분 종료가 볼륨을 갱신하지 않음**
```python
# 0.30 lots 열기
ticket = await sugar.buy_market(volume=0.30)

# 단계별로 종료
await sugar.close_position_partial(ticket, 0.10)  # 0.20 남음
await sugar.close_position_partial(ticket, 0.10)  # 0.10 남음
await sugar.close_position_partial(ticket, 0.10)  # 0.00 남음

# 오류: 포지션이 완전히 종료되어 추가 부분 종료에 티켓이 유효하지 않음
await sugar.close_position_partial(ticket, 0.05)
```

**해결책:** 포지션이 여전히 존재하는지 확인하세요
```python
# 각 부분 종료 후 포지션 존재 여부 검증
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # 포지션이 여전히 존재하는지 확인
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("포지션 완전 종료됨")
```

---

## 프로 팁

**팁 1: 백분율로 단계적 청산**
```python
# 현재 포지션 볼륨 가져오기
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # 포지션의 50% 종료
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"50% 종료됨: {close_volume} lots")
```

**팁 2: SL 조정과 결합**
```python
# 부분 종료 후 SL을 손익분기점으로 이동
entry_price = 1.0850

# 50% 종료
await sugar.close_position_partial(ticket, volume=0.05)

# 남은 분량의 SL을 손익분기점으로 이동
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**팁 3: 피라미드 청산 전략**
```python
# 피라미드 방식으로 청산 (큰 분량 먼저)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # 절반 종료
    (0.10, "33%"),  # 남은 분량의 3분의 1 종료
    (0.05, "17%")   # 적은 분량 유지
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"{label} 종료됨: {volume} lots")

    await asyncio.sleep(60)  # 청산 사이 대기
```

---

## 📚 참고

- [close_position](close_position.md) - 포지션 전체 종료
- [close_all_positions](close_all_positions.md) - 모든 포지션 종료
- [modify_position_sltp](modify_position_sltp.md) - SL/TP 수정
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY 포지션 열기
