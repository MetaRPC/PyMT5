# 포지션 완전 종료 (`close_position`)

> **Sugar 메서드:** 티켓 번호로 열린 포지션을 한 번의 호출로 종료합니다.

**API 정보:**

* **메서드:** `sugar.close_position(ticket: int)`
* **반환값:** 정상적으로 종료되면 `True`, 그렇지 않으면 `False`
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 예 | - | 종료할 포지션의 티켓 번호 |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `bool` | 포지션이 종료되면 (return_code == 10009) `True`, 그렇지 않으면 `False` |

---

## 🏛️ 핵심 사항

**기능:**

- 티켓 번호로 식별되는 포지션 전체를 종료합니다
- 반대 방향의 시장가 주문을 자동으로 생성합니다 (BUY→SELL, SELL→BUY)
- 성공 여부를 불리언으로 반환합니다
- 터미널이 반환한 코드를 검증합니다

**주요 동작:**

- BUY 포지션은 BID 가격의 SELL로 종료됩니다
- SELL 포지션은 ASK 가격의 BUY로 종료됩니다
- 종료에 실패하면 예외 없이 False를 반환합니다
- 성공 시 터미널에서 포지션이 제거됩니다

---

## ⚡ 내부 동작

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 티켓으로 OrderCloseRequest를 생성합니다
2. Sugar가 Service.close_order()를 호출합니다
3. Service가 Account.order_close()로 전달합니다
4. Account가 터미널로 gRPC 요청을 보냅니다
5. 터미널이 포지션을 종료할 반대 방향 시장가 주문을 생성합니다
6. Sugar가 return_code == 10009 (TRADE_RETCODE_DONE)를 확인합니다
7. 성공 시 True, 실패 시 False를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## 사용 시점

**다음과 같은 경우에 `close_position()`을 사용하세요:**

- 포지션을 완전히 청산해야 할 때
- 수동으로 수익을 실현하거나 손실을 줄일 때
- 긴급하게 포지션을 종료할 때
- 트레이딩 세션 종료 시 정리할 때

**사용하지 말아야 할 경우:**

- 부분 종료를 원할 때 (`close_position_partial()` 사용)
- 모든 포지션을 종료하려 할 때 (`close_all_positions()` 사용)
- 포지션이 이미 종료된 경우

---

## 🔗 예제

### 예제 1: 기본 포지션 종료

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"포지션 열림: #{ticket}")

    # 포지션 종료
    success = await sugar.close_position(ticket)

    if success:
        print(f"포지션 #{ticket}이(가) 정상적으로 종료되었습니다")
    else:
        print(f"포지션 #{ticket} 종료 실패")
```

### 예제 2: 수익 확인과 함께 종료

```python
async def close_with_profit_check():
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

    # 수익 모니터링
    while True:
        profit = await sugar.get_floating_profit()
        print(f"현재 수익: ${profit:.2f}")

        # 수익 >= $50 또는 손실 >= $20이면 종료
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"${profit:.2f}에서 포지션 종료")
                break
            else:
                print("종료 실패, 재시도 중...")

        await asyncio.sleep(5)
```

### 예제 3: 여러 포지션 종료

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 여러 포지션 열기
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"포지션 {i+1}: #{ticket}")

    # 각 포지션 종료
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"종료됨 #{ticket}")
        else:
            print(f"실패 #{ticket}")
```

---

## 흔한 실수

**실수 1: 반환값을 확인하지 않음**
```python
# 나쁜 예: 종료가 항상 성공한다고 가정
await sugar.close_position(ticket)
# 종료에 실패하면 포지션이 여전히 열려 있을 수 있습니다!
```

**해결책:** 항상 반환값을 확인하세요
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"포지션 {ticket} 종료 실패")
    # 실패 처리 (재시도, 알림 등)
```

**실수 2: 이미 종료된 포지션을 종료하려 함**
```python
# 포지션 종료
await sugar.close_position(ticket)

# 오류: 다시 종료 시도
await sugar.close_position(ticket)  # False 반환
```

**해결책:** 종료된 포지션을 추적하세요
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# 나중에: 종료 전에 확인
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**실수 3: 시장 상황을 무시함**
```python
# 주말에는 시장이 닫혀 있음
success = await sugar.close_position(ticket)  # False 반환
```

**해결책:** 시장 시간을 확인하거나 우아하게 처리하세요
```python
success = await sugar.close_position(ticket)

if not success:
    # 시장 마감, 연결 문제 등일 수 있습니다
    print("종료 실패 - 시장 상태 확인")
```

---

## 프로 팁

**팁 1: 견고성을 위해 try-except와 함께 사용**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("포지션 종료됨")
    else:
        print("종료가 False를 반환함")

except Exception as e:
    print(f"종료 중 예외 발생: {e}")
```

**팁 2: 포지션 수익 확인과 결합**
```python
# 종료 전 최종 수익 조회
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"수익 ${profit:.2f}로 종료됨")
```

**팁 3: magic number로 포지션 종료**
```python
# 모든 포지션 가져오기
positions_data = await sugar._service.get_opened_orders()

# 특정 magic을 가진 포지션만 종료
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"magic {magic_to_close} 종료됨: #{pos.ticket}")
```

---

## 📚 참고

- [close_all_positions](close_all_positions.md) - 열린 모든 포지션 종료
- [close_position_partial](close_position_partial.md) - 포지션 부분 종료
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY 포지션 열기
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SELL 포지션 열기
