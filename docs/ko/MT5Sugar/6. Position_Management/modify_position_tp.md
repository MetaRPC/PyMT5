# 포지션 Take Profit만 수정 (`modify_position_tp`)

> **Sugar 메서드:** 포지션의 Take Profit만 수정하는 편의 메서드입니다.

**API 정보:**

* **메서드:** `sugar.modify_position_tp(ticket, tp)`
* **반환값:** 정상적으로 수정되면 `True`, 그렇지 않으면 `False`
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 예 | - | 포지션 티켓 번호 |
| `tp` | `float` | 예 | - | 새 Take Profit 가격 |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `bool` | 수정이 성공하면 (return_code == 10009) `True`, 그렇지 않으면 `False` |

**예외 발생:**
- 주어진 티켓의 포지션을 찾을 수 없으면 `ValueError`

---

## 🏛️ 핵심 사항

**기능:**

- Take Profit 가격만 수정합니다
- Stop Loss는 변경하지 않습니다
- `modify_position_sltp()`를 감싼 편의 wrapper입니다
- TP만 수정할 때 더 깔끔한 구문을 제공합니다

**주요 동작:**

- Stop Loss는 변경되지 않습니다
- 브로커의 최소 stop level을 준수해야 합니다
- TP는 포지션 방향에 유효해야 합니다
- 내부적으로 `modify_position_sltp(ticket, sl=None, tp=tp)`를 호출합니다

---

## ⚡ 내부 동작

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 tp 파라미터와 sl=None으로 modify_position_sltp()를 호출합니다
2. 전체 체인은 [modify_position_sltp](modify_position_sltp.md)를 참조하세요
3. Stop Loss 값은 현재 포지션에서 보존됩니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- 내부 호출: `src/pymt5/mt5_sugar.py:1196`

---

## 사용 시점

**다음과 같은 경우에 `modify_position_tp()`를 사용하세요:**

- Take Profit만 변경하면 될 때
- 수익 목표를 늘릴 때
- TP가 없는 포지션에 TP를 추가할 때
- Stop Loss는 변경하지 않아야 할 때

**사용하지 말아야 할 경우:**

- SL과 TP를 모두 수정해야 할 때 (`modify_position_sltp()` 사용)
- SL만 수정하려 할 때 (`modify_position_sl()` 사용)

---

## 🔗 예제

### 예제 1: 포지션에 TP 추가

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # TP 없이 포지션 열기
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # 처음에는 TP 없음
    )

    print(f"포지션 열림: #{ticket}, SL만 있음")

    # 나중에 Take Profit 추가
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"{tp_price}에 TP 추가됨")

```

### 예제 2: 수익 목표 연장

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 보수적인 TP로 열기
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # 보수적인 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"초기 TP: {initial_tp} (50 pips)")

    # 추세가 지속되면 TP 연장
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # TP를 100 pips로 연장
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP가 {new_tp}로 연장됨 (100 pips)")

```

### 예제 3: 변동성 기반 동적 TP

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 포지션 열기
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # 최근 가격 움직임을 기반으로 TP 계산 (단순화)
    # 실제 시나리오에서는 ATR 등 변동성 지표를 사용하세요
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # TP를 현재 Spread의 3배로 설정
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"동적 TP가 {tp_price}에 설정됨")
        print(f"TP 거리: {tp_distance:.5f}")

```

---

## 흔한 실수

**실수 1: SL이 변경되지 않는다는 점을 잊음**
```python
# 포지션에 1.0800 SL이 있었다면 1.0800으로 유지됩니다
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL은 여전히 1.0800이며 제거되지 않습니다
```

**해결책:** SL도 수정하려면 modify_position_sltp()를 사용하세요
```python
# 둘 다 수정
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**실수 2: 잘못된 TP 방향**
```python
# 1.0850의 BUY 포지션
ticket = await sugar.buy_market()

# 오류: 진입 가격보다 낮은 TP
await sugar.modify_position_tp(ticket, tp=1.0800)  # 방향이 잘못됨
```

**해결책:** BUY는 TP가 진입가 위라는 점을 기억하세요
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # 올바름
```

**실수 3: TP를 너무 가깝게 설정**
```python
# 브로커가 최소 거리를 요구함
bid = await sugar.get_bid()  # 1.0850

# 오류: TP가 2 pips만 떨어져 있음 (브로커 최소값은 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# False 반환
```

**해결책:** 브로커의 최소 stop level을 준수하세요
```python
bid = await sugar.get_bid()

# 최소 브로커 기준 이상 사용 (예: 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## 프로 팁

**팁 1: 0으로 설정하여 TP 제거**
```python
# Take Profit 제거 (SL 유지)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**팁 2: 포지션 크기에 따라 TP 조정**
```python
# 큰 포지션 = 더 가까운 TP (리스크 감소)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # 큰 포지션: 보수적인 TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # 작은 포지션: 공격적인 TP (100 pips)
        tp = pos.price_open + 0.0100

    # BUY 포지션의 경우
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**팁 3: 점진적 TP 조정**
```python
# 포지션이 수익 방향으로 움직임에 따라 TP 연장
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # 점진적 목표

for new_tp in tps:
    # 가격이 현재 TP에 더 가까워질 때까지 대기
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP가 {new_tp}로 연장됨")
```

---

## 📚 참고

- [modify_position_sl](modify_position_sl.md) - Stop Loss만 수정
- [modify_position_sltp](modify_position_sltp.md) - SL과 TP 모두 수정
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP와 함께 열기
- [close_position](close_position.md) - 포지션 종료
