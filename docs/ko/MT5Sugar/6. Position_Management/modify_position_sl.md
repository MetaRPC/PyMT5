# 포지션 Stop Loss만 수정 (`modify_position_sl`)

> **Sugar 메서드:** 포지션의 Stop Loss만 수정하는 편의 메서드입니다.

**API 정보:**

* **메서드:** `sugar.modify_position_sl(ticket, sl)`
* **반환값:** 정상적으로 수정되면 `True`, 그렇지 않으면 `False`
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 예 | - | 포지션 티켓 번호 |
| `sl` | `float` | 예 | - | 새 Stop Loss 가격 |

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

- Stop Loss 가격만 수정합니다
- Take Profit은 변경하지 않습니다
- `modify_position_sltp()`를 감싼 편의 wrapper입니다
- SL만 수정할 때 더 깔끔한 구문을 제공합니다

**주요 동작:**

- Take Profit은 변경되지 않습니다
- 브로커의 최소 stop level을 준수해야 합니다
- SL은 포지션 방향에 유효해야 합니다
- 내부적으로 `modify_position_sltp(ticket, sl=sl, tp=None)`을 호출합니다

---

## ⚡ 내부 동작

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 sl 파라미터와 tp=None으로 modify_position_sltp()를 호출합니다
2. 전체 체인은 [modify_position_sltp](modify_position_sltp.md)를 참조하세요
3. Take Profit 값은 현재 포지션에서 보존됩니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- 내부 호출: `src/pymt5/mt5_sugar.py:1196`

---

## 사용 시점

**다음과 같은 경우에 `modify_position_sl()`을 사용하세요:**

- Stop Loss만 변경하면 될 때
- 트레일링 스톱을 구현할 때
- SL을 손익분기점으로 이동할 때
- Take Profit은 변경하지 않아야 할 때

**사용하지 말아야 할 경우:**

- SL과 TP를 모두 수정해야 할 때 (`modify_position_sltp()` 사용)
- TP만 수정하려 할 때 (`modify_position_tp()` 사용)

---

## 🔗 예제

### 예제 1: SL을 손익분기점으로 이동

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0850에 포지션 열기
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 30 pips 수익 대기
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # SL을 손익분기점으로 이동 (TP는 원래 목표에 유지)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL이 손익분기점으로 이동됨: {entry_price}")
                break

        await asyncio.sleep(5)

```

### 예제 2: Stop Loss 조이기

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pip SL로 열기
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"초기 SL: {initial_sl}")

    # 일정 시간 후 30 pips로 조이기
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL이 조여짐: {new_sl}")

```

### 예제 3: 간단한 트레일링 스톱

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 포지션 열기
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # 초기 SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # 스톱 트레일링
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL은 위로만 이동
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL 트레일링됨: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## 흔한 실수

**실수 1: TP가 변경되지 않는다는 점을 잊음**
```python
# 포지션에 1.0950 TP가 있었다면 1.0950으로 유지됩니다
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP는 여전히 1.0950이며 제거되지 않습니다
```

**해결책:** TP도 수정하려면 modify_position_sltp()를 사용하세요
```python
# 둘 다 수정
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**실수 2: 잘못된 SL 방향**
```python
# 1.0850의 BUY 포지션
ticket = await sugar.buy_market()

# 오류: 진입 가격보다 높은 SL
await sugar.modify_position_sl(ticket, sl=1.0900)  # 방향이 잘못됨
```

**해결책:** BUY는 SL이 진입가 아래라는 점을 기억하세요
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # 올바름
```

**실수 3: 반환값을 확인하지 않음**
```python
# 수정이 실패할 수 있습니다 (브로커 제한 등)
await sugar.modify_position_sl(ticket, sl=1.0800)
# 실패했다면 SL이 변경되지 않았을 수 있습니다
```

**해결책:** 반환값을 확인하세요
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL 수정 실패")
```

---

## 프로 팁

**팁 1: 0으로 설정하여 SL 제거**
```python
# Stop Loss 제거 (TP 유지)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**팁 2: 모든 포지션의 SL 일괄 수정**
```python
# 모든 포지션을 손익분기점으로 이동
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # SL을 진입 가격으로 이동
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"포지션 #{pos.ticket}이(가) 손익분기점으로 이동됨")
```

**팁 3: 점진적 SL 조이기**
```python
# 가격이 움직임에 따라 SL을 점진적으로 조이기
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # 점점 더 타이트하게

for new_sl in stops:
    # 더 타이트한 SL이 정당화될 때까지 가격 대기
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL이 {new_sl}로 조여짐")
```

---

## 📚 참고

- [modify_position_tp](modify_position_tp.md) - Take Profit만 수정
- [modify_position_sltp](modify_position_sltp.md) - SL과 TP 모두 수정
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP와 함께 열기
- [close_position](close_position.md) - 포지션 종료
