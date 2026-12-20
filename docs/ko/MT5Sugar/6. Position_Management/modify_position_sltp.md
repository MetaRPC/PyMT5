# 포지션 SL/TP 수정 (`modify_position_sltp`)

> **Sugar 메서드:** 열린 포지션의 Stop Loss 및/또는 Take Profit을 수정합니다.

**API 정보:**

* **메서드:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **반환값:** 정상적으로 수정되면 `True`, 그렇지 않으면 `False`
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 예 | - | 포지션 티켓 번호 |
| `sl` | `Optional[float]` | 아니오 | `None` | 새 Stop Loss 가격 (None이면 현재 값 유지) |
| `tp` | `Optional[float]` | 아니오 | `None` | 새 Take Profit 가격 (None이면 현재 값 유지) |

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

- 티켓으로 현재 포지션을 가져옵니다
- Stop Loss 및/또는 Take Profit을 수정합니다
- 수정하지 않은 값은 보존합니다
- 터미널로 수정을 검증합니다

**주요 동작:**

- 현재 SL이나 TP를 그대로 유지하려면 `None`을 전달하세요
- 브로커의 최소 stop level을 준수해야 합니다
- SL/TP는 포지션 방향에 유효해야 합니다
- 수정에 실패하면 False를 반환합니다

---

## ⚡ 내부 동작

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 Service.get_opened_orders()를 통해 모든 포지션을 가져옵니다
2. Sugar가 일치하는 티켓의 포지션을 검색합니다
3. 찾을 수 없으면 ValueError를 발생시킵니다
4. 새 값이 None이면 Sugar가 현재 SL/TP를 보존합니다
5. Sugar가 티켓과 새 SL/TP로 OrderModifyRequest를 생성합니다
6. Sugar가 Service.modify_order()를 호출합니다
7. Service가 Account.order_modify()로 전달합니다
8. returned_code == 10009이면 True, 그렇지 않으면 False를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## 사용 시점

**다음과 같은 경우에 `modify_position_sltp()`를 사용하세요:**

- 포지션이 수익 방향으로 움직인 후 Stop Loss를 조정할 때
- 포지션을 연 후 Take Profit을 설정할 때
- 트레일링 스톱 전략을 구현할 때
- 리스크 관리를 위해 조정할 때

**사용하지 말아야 할 경우:**

- SL만 수정하려 할 때 (명확성을 위해 `modify_position_sl()` 사용)
- TP만 수정하려 할 때 (명확성을 위해 `modify_position_tp()` 사용)
- 포지션이 이미 종료된 경우

---

## 🔗 예제

### 예제 1: 기존 포지션에 SL/TP 추가

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SL/TP 없이 포지션 열기
    ticket = await sugar.buy_market(volume=0.1)
    print(f"포지션 열림: #{ticket}")

    # 연 후 SL/TP 추가
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # 1.0800에 Stop Loss
        tp=1.0950   # 1.0950에 Take Profit
    )

    if success:
        print("SL/TP가 정상적으로 추가됨")
    else:
        print("SL/TP 추가 실패")

```

### 예제 2: Stop Loss를 손익분기점으로 이동

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0850에 BUY 포지션 열기
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # 초기 SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 포지션 모니터링
    while True:
        current_price = await sugar.get_bid()

        # 30 pips 수익 시 SL을 손익분기점으로 이동
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # SL을 진입가(손익분기점)로 이동
                tp=None          # TP는 변경하지 않음
            )

            if success:
                print("Stop Loss가 손익분기점으로 이동됨")
                break

        await asyncio.sleep(5)

```

### 예제 3: 트레일링 스톱

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY 포지션 열기
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # 초기 SL 50 pips

    # 초기 SL 설정
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # 스톱 트레일링
    while True:
        current_price = await sugar.get_bid()

        # 최고가 갱신
        if current_price > best_price:
            best_price = current_price

            # 새 SL 계산
            new_sl = best_price - trailing_distance

            # SL은 위로만 이동, 아래로는 절대 안 됨
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL이 {new_sl:.5f}로 트레일링됨")

        await asyncio.sleep(5)

```

---

## 흔한 실수

**실수 1: 잘못된 SL/TP 방향**
```python
# 1.0850에 연 BUY 포지션
ticket = await sugar.buy_market()

# 오류: SL이 진입가 위, TP가 진입가 아래 (거꾸로!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # 틀림: SL이 진입가 위
    tp=1.0800   # 틀림: TP가 진입가 아래
)
# 수정이 실패할 가능성이 높습니다
```

**해결책:** BUY는 SL이 아래, TP가 위라는 점을 기억하세요
```python
# 1.0850의 BUY 포지션
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # 올바름: SL이 진입가 아래
    tp=1.0950   # 올바름: TP가 진입가 위
)
```

**실수 2: 포지션을 찾을 수 없는 경우를 처리하지 않음**
```python
# 포지션이 이미 종료되었거나 티켓이 유효하지 않음
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**해결책:** 먼저 포지션이 존재하는지 확인하세요
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"포지션 {ticket}을(를) 찾을 수 없음")
```

**실수 3: SL/TP가 현재 가격에 너무 가까움**
```python
# 브로커가 최소 10 pips stop level을 요구함
bid = await sugar.get_bid()  # 1.0850

# 오류: SL이 2 pips만 떨어져 있음 (브로커 최소값은 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # 너무 가까움!
)
# False 반환
```

**해결책:** 브로커의 최소 stop level을 준수하세요
```python
bid = await sugar.get_bid()

# 최소 브로커 기준 이상 사용 (예: 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips 떨어짐
)
```

---

## 프로 팁

**팁 1: 필요한 것만 수정**
```python
# SL만 수정, TP는 변경하지 않음
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# TP만 수정, SL은 변경하지 않음
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# 둘 다 수정
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**팁 2: 0으로 설정하여 SL/TP 제거**
```python
# Stop Loss와 Take Profit 제거
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**팁 3: 여러 포지션 일괄 수정**
```python
# 모든 포지션의 SL 수정
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # 수익 중인 모든 포지션의 SL을 손익분기점으로 이동
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # 진입 가격
            tp=None
        )
        print(f"포지션 #{pos.ticket}이(가) 손익분기점으로 이동됨")
```

---

## 📚 참고

- [modify_position_sl](modify_position_sl.md) - Stop Loss만 수정
- [modify_position_tp](modify_position_tp.md) - Take Profit만 수정
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP와 함께 열기
- [close_position](close_position.md) - 포지션 완전 종료
