# BUY LIMIT 주문 배치 (`buy_limit`)

> **Sugar 메서드:** 현재 가격보다 낮게 매수하기 위해 BUY LIMIT 예약 주문을 배치합니다.

**API 정보:**

* **메서드:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **반환:** 주문 ticket 번호 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 아니요 | `None` | 거래 심볼 (지정하지 않으면 기본값 사용) |
| `volume` | `float` | 아니요 | `0.01` | lots 단위의 주문 볼륨 |
| `price` | `float` | 예 | `0.0` | LIMIT 가격 (현재 ASK보다 낮아야 함) |
| `comment` | `str` | 아니요 | `""` | 주문 코멘트 (터미널에서 보임) |
| `magic` | `int` | 아니요 | `0` | 주문 식별을 위한 magic number |

---

## 반환 값

| 유형 | 설명 |
|------|-------------|
| `int` | 주문 ticket 번호 (고유 식별자) |

**발생시키는 예외:**

- 심볼을 지정하지 않고 기본값도 설정되지 않으면 `ValueError`
- 주문 배치가 실패하면 `RuntimeError` (returned_code != 10009)

---

## 🏛️ 핵심 사항

**하는 일:**

- BUY LIMIT 예약 주문을 생성합니다
- ASK 가격이 지정된 수준으로 하락하면 주문이 발동됩니다
- 발동되면 자동으로 BUY 포지션으로 전환됩니다
- 발동되거나 취소될 때까지 주문은 대기 상태로 유지됩니다

**주요 동작:**

- BUY LIMIT 가격은 현재 ASK보다 낮아야 합니다
- 주문은 지정 가격 또는 그보다 유리한 가격에서만 체결됩니다
- 더 낮은 가격에 매수하는 데 사용됩니다 (저점 매수)
- 슬리피지를 사용하지 않습니다 (LIMIT 주문은 정확한 가격에 체결됨)

---

## ⚡ 내부 동작

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 TMT5_ORDER_TYPE_BUY_LIMIT로 OrderSendRequest를 생성합니다
2. Sugar가 request와 함께 Service.place_order()를 호출합니다
3. Service가 Account.order_send()로 전달합니다
4. Account가 터미널에 gRPC 요청을 보냅니다
5. Sugar가 returned_code == 10009(TRADE_RETCODE_DONE)를 검증합니다
6. result.order에서 주문 ticket을 반환합니다
7. 가격에 도달할 때까지 주문은 터미널에서 대기 상태로 유지됩니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `buy_limit()`을 사용하세요:**

- 더 낮은 가격에 매수하려는 경우 (조정 대기)
- 가격이 수준에 도달하기 전에 진입을 계획할 때
- 즉시 체결 시 Spread 지불을 피하고 싶을 때
- 저점 매수 전략을 구현할 때

**사용하지 말아야 할 경우:**

- 즉각적인 포지션이 필요한 경우 (`buy_market()` 사용)
- 현재 가격보다 높게 매수하려는 경우 (`buy_stop()` 사용)
- 가격이 LIMIT 수준에 영영 도달하지 않을 수 있는 경우 (시장가 주문 고려)

---

## 🔗 예제

### 예제 1: 기본 Buy Limit 주문

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 ASK: 1.0850
    # 1.0840(현재 가격보다 낮음)에 BUY LIMIT 배치
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT 주문 배치됨: #{ticket}")

# 출력:
# BUY LIMIT 주문 배치됨: #123456791
```

### 예제 2: 여러 LIMIT 주문 (그리드 트레이딩)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 가격: 1.0850
    # 여러 수준에 BUY LIMIT 주문 배치
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"주문 #{ticket} at {price}")

    print(f"배치된 총 주문 수: {len(tickets)}")
```

### 예제 3: 조건부 LIMIT 주문

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 가격 가져오기
    ask = await sugar.get_ask()

    # 현재 가격보다 20 pips 낮게 LIMIT 배치
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips 아래

    # 가격이 합리적인지 확인
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"{limit_price}에 BUY LIMIT 설정")
    else:
        print("계산된 LIMIT 가격이 유효하지 않음")
```

---

## 흔한 실수

**실수 1: 현재 ASK보다 높은 가격**
```python
# 오류: BUY LIMIT는 현재 가격보다 낮아야 합니다
# 현재 ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # 현재 가격보다 높음
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**해결책:** LIMIT 가격이 현재 ASK보다 낮은지 확인하세요
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (현재보다 낮음)
ticket = await sugar.buy_limit(price=limit_price)
```

**실수 2: 잘못된 가격 형식**
```python
# 오류: 가격 대신 pips 사용
ticket = await sugar.buy_limit(price=20)  # 잘못됨: 20은 가격이 아님
```

**해결책:** pips가 아니라 실제 가격을 사용하세요
```python
# 먼저 현재 가격 가져오기
ask = await sugar.get_ask()  # 1.0850

# 목표 가격 계산
target = ask - 0.0020  # EURUSD의 경우 20 pips 아래

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## 유용한 팁

**팁 1: 가격 정밀도를 위해 심볼의 digits 사용**
```python
# 가격이 올바른 소수 자릿수를 갖도록 보장
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# LIMIT 가격을 심볼의 digits로 반올림
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**팁 2: 예약 주문 모니터링**
```python
# LIMIT 주문 배치
ticket = await sugar.buy_limit(price=1.0840)

# 주문이 아직 대기 중인지 체결되었는지 확인
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"주문 {ticket}은 아직 대기 중")
        break
else:
    print(f"주문 {ticket} 체결됨 (포지션이 됨)")
```

**팁 3: Stop Loss와 결합**
```python
# LIMIT 주문을 배치한 다음 체결되면 SL로 수정
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# 주문이 체결되기(포지션이 되기)를 기다림
# 그런 다음 손절 추가
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("주문이 아직 체결되지 않음")
```

---

## 📚 함께 보기

- [sell_limit](sell_limit.md) - SELL LIMIT 예약 주문 배치
- [buy_stop](buy_stop.md) - BUY STOP 예약 주문 배치
- [buy_market](buy_market.md) - BUY 포지션 즉시 열기
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - SL/TP와 함께 BUY LIMIT
