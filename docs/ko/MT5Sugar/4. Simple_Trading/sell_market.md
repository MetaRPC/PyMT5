# 시장가로 SELL 포지션 열기 (`sell_market`)

> **Sugar 메서드:** 현재 시장 가격으로 SELL 포지션을 한 번의 호출로 엽니다.

**API 정보:**

* **메서드:** `sugar.sell_market(symbol, volume, comment, magic)`
* **반환:** 포지션 ticket 번호 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 아니요 | `None` | 거래 심볼 (지정하지 않으면 기본값 사용) |
| `volume` | `float` | 아니요 | `0.01` | lots 단위의 포지션 볼륨 |
| `comment` | `str` | 아니요 | `""` | 주문 코멘트 (터미널에서 보임) |
| `magic` | `int` | 아니요 | `0` | 주문 식별을 위한 magic number |

---

## 반환 값

| 유형 | 설명 |
|------|-------------|
| `int` | 포지션 ticket 번호 (고유 식별자) |

**발생시키는 예외:**

- 심볼을 지정하지 않고 기본값도 설정되지 않으면 `ValueError`
- 주문 체결이 실패하면 `RuntimeError` (returned_code != 10009)

---

## 🏛️ 핵심 사항

**하는 일:**

- 터미널에서 현재 BID 가격을 가져옵니다
- SELL 시장가 주문 request를 생성합니다
- 10 points 슬리피지 허용치로 주문을 체결합니다
- 성공 시 ticket 번호를 반환합니다

**주요 동작:**

- SELL = 가격이 하락할 때 수익
- BID 가격(더 낮은 가격)을 사용합니다
- 기본 슬리피지: 10 points
- 주문이 실패하면 예외를 발생시킵니다
- 포지션이 시장가로 즉시 열립니다

---

## ⚡ 내부 동작

```
MT5Sugar.sell_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 Service 계층을 통해 현재 tick을 가져옵니다
2. Sugar가 TMT5_ORDER_TYPE_SELL로 OrderSendRequest를 생성합니다
3. Sugar가 request와 함께 Service.place_order()를 호출합니다
4. Service가 Account.order_send()로 전달합니다
5. Account가 터미널에 gRPC 요청을 보냅니다
6. Sugar가 returned_code == 10009(TRADE_RETCODE_DONE)를 검증합니다
7. result.order에서 ticket 번호를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `sell_market()`을 사용하세요:**

- 가격이 하락할 것으로 예상할 때
- 즉각적인 포지션 체결이 필요할 때
- SL이나 TP가 필요 없을 때 (간단한 진입)
- 기본적인 거래 전략을 구축할 때

**사용하지 말아야 할 경우:**

- 진입 시 SL/TP가 필요한 경우 (`sell_market_with_sltp()` 사용)
- 특정 가격에 진입하려는 경우 (`sell_limit()` 또는 `sell_stop()` 사용)
- 시장이 마감되었거나 유동성이 없는 경우
- 가격이 너무 빠르게 움직이는 경우 (예약 주문 고려)

---

## 🔗 예제

### 예제 1: 기본 SELL 포지션

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 기본 볼륨(0.01 lot)으로 SELL 포지션 열기
    ticket = await sugar.sell_market()
    print(f"포지션 열림: #{ticket}")

# 출력:
# 포지션 열림: #123456790
```

### 예제 2: 사용자 지정 파라미터로 SELL

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD에서 0.1 lot SELL 포지션 열기
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### 예제 3: 헤징 전략 (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # 헤징을 위해 반대 포지션 열기
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"헤지 열림: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # 이후 모니터링하여 수익이 난 쪽 청산
        balance = await sugar.get_balance()
        print(f"잔고: ${balance}")

    except RuntimeError as e:
        print(f"헤징 실패: {e}")
```

---

## 흔한 실수

**실수 1: BUY와 SELL 혼동**
```python
# 잘못됨: SELL이 포지션을 "매도하여 청산"하는 것이라고 생각
# SELL은 가격 하락으로 수익을 내는 새 포지션을 엽니다
ticket = await sugar.sell_market()  # 새 SELL 포지션을 엶

# 포지션을 청산하려면 대신 close_position()을 사용하세요
await sugar.close_position(ticket)
```

**해결책:** SELL = 숏 포지션 열기임을 기억하세요
```python
# 숏(SELL) 포지션 열기
sell_ticket = await sugar.sell_market()  # 가격이 하락하면 수익

# 해당 포지션 청산
await sugar.close_position(sell_ticket)
```

**실수 2: 머릿속에서 BID 대신 ASK 사용**
```python
# SELL은 BID 가격(더 낮은 가격)을 사용합니다
# 현재 가격이 BID=1.08430, ASK=1.08445인 경우
# SELL은 1.08430(BID)에 열립니다
# 가격이 1.08430 아래로 떨어지면 수익
```

**해결책:** 기억하세요: SELL은 BID, BUY는 ASK 사용
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL은 BID에 열림
sell_ticket = await sugar.sell_market()  # 1.08430에 열림
```

**실수 3: 수익 방향에 대한 잘못된 기대**
```python
# 잘못됨: 가격이 오를 때 수익을 기대
ticket = await sugar.sell_market()
# 가격이 1.0843 → 1.0850으로 이동
# 결과: 손실 (수익 아님)

# 올바름: 가격이 하락할 때 수익
ticket = await sugar.sell_market()
# 가격이 1.0843 → 1.0835로 이동
# 결과: 수익
```

---

## 유용한 팁

**팁 1: SELL 전에 추세 확인**
```python
# 추세를 위한 간단한 이동 평균 교차
current_price = await sugar.get_bid()

# 가격이 이동 평균 아래일 때 SELL (하락 추세)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**팁 2: 포지션 모니터링과 결합**
```python
import asyncio

# SELL을 열고 수익 모니터링
ticket = await sugar.sell_market(volume=0.1)

# 목표에 도달할 때까지 포지션의 수익을 폴링
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # 포지션이 더 이상 열려 있지 않음
    print(f"현재 수익: ${pos.profit:.2f}")

    # 수익 목표 도달 시 청산
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**팁 3: SELL 전에 Spread 확인 사용**
```python
# 매도 전에 Spread가 좁은지 확인
spread = await sugar.get_spread()

if spread < 0.0002:  # EURUSD의 경우 2 pips
    ticket = await sugar.sell_market()
else:
    print(f"SELL하기에 Spread가 너무 넓음: {spread}")
```

---

## 📚 함께 보기

- [buy_market](buy_market.md) - 시장가로 BUY 포지션 열기
- [sell_limit](sell_limit.md) - SELL LIMIT 예약 주문 배치
- [sell_stop](sell_stop.md) - SELL STOP 예약 주문 배치
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - SL/TP와 함께 SELL 열기
- [close_position](../6.%20Position_Management/close_position.md) - ticket으로 포지션 청산
