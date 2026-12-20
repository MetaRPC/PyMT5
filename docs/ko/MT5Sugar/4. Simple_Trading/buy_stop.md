# BUY STOP 주문 배치 (`buy_stop`)

> **Sugar 메서드:** 현재 가격보다 높게 매수하기 위해 BUY STOP 예약 주문을 배치합니다 (돌파 진입).

**API 정보:**

* **메서드:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **반환:** 주문 ticket 번호 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def buy_stop(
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
| `price` | `float` | 예 | `0.0` | STOP 가격 (현재 ASK보다 높아야 함) |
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

- BUY STOP 예약 주문을 생성합니다
- ASK 가격이 지정된 수준으로 상승하면 주문이 발동됩니다
- 발동되면 자동으로 BUY 포지션으로 전환됩니다
- 발동되거나 취소될 때까지 주문은 대기 상태로 유지됩니다

**주요 동작:**

- BUY STOP 가격은 현재 ASK보다 높아야 합니다
- 돌파 거래에 사용됩니다 (가격이 저항선을 돌파할 때 매수)
- STOP 가격에 도달하면 시장가로 체결됩니다 (정확한 가격이 아님)
- 추세 추종 전략에 유용합니다

---

## ⚡ 내부 동작

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 TMT5_ORDER_TYPE_BUY_STOP으로 OrderSendRequest를 생성합니다
2. Sugar가 request와 함께 Service.place_order()를 호출합니다
3. Service가 Account.order_send()로 전달합니다
4. Account가 터미널에 gRPC 요청을 보냅니다
5. Sugar가 returned_code == 10009(TRADE_RETCODE_DONE)를 검증합니다
6. result.order에서 주문 ticket을 반환합니다
7. 가격이 STOP 수준에 도달할 때까지 주문은 대기 상태로 유지됩니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `buy_stop()`을 사용하세요:**

- 저항선 위 돌파를 거래할 때
- 상승 추세를 추종할 때 (모멘텀 매수)
- 가격이 방향을 확인할 때만 진입하려는 경우
- 돌파 전략을 구현할 때

**사용하지 말아야 할 경우:**

- 즉각적인 포지션이 필요한 경우 (`buy_market()` 사용)
- 더 낮은 가격에 매수하려는 경우 (`buy_limit()` 사용)
- STOP에 도달하기 전에 가격이 반전될 수 있는 경우
- 횡보 시장인 경우 (가짜 돌파)

---

## 🔗 예제

### 예제 1: 기본 돌파 진입

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 ASK: 1.0850
    # 1.0870의 저항선
    # 저항선 위에 BUY STOP 배치
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP 주문 배치됨: #{ticket}")

# 출력:
# BUY STOP 주문 배치됨: #123456793
```

### 예제 2: 여러 돌파 수준

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 가격: 1.0850
    # 주요 저항 수준
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # 각 저항선보다 약간 위에 BUY STOP 배치
        stop_price = resistance + 0.0005  # 5 pips 위

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"{stop_price}에 BUY STOP: #{ticket}")

    print(f"총 돌파 주문: {len(tickets)}")
```

### 예제 3: BUY STOP을 이용한 추세 추종

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 고점 가져오기
    ask = await sugar.get_ask()

    # 현재 가격보다 20 pips 위에 BUY STOP 배치
    # (상승 추세가 지속되는 경우에만 진입)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips 위

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"{stop_price}에 BUY STOP (상승 추세 확인)")
    print(f"주문: #{ticket}")
```

---

## 흔한 실수

**실수 1: 현재 ASK보다 낮은 가격**
```python
# 오류: BUY STOP은 현재 가격보다 높아야 합니다
# 현재 ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # 현재 가격보다 낮음
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**해결책:** STOP 가격이 현재 ASK보다 높은지 확인하세요
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (현재보다 높음)
ticket = await sugar.buy_stop(price=stop_price)
```

**실수 2: BUY STOP과 BUY LIMIT 혼동**
```python
# BUY LIMIT: 현재 가격보다 낮게 매수 (더 유리한 가격)
# BUY STOP: 현재 가격보다 높게 매수 (돌파)

# 현재 가격: 1.0850

# LIMIT: 가격이 1.0840으로 떨어지면 매수
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: 가격이 1.0870으로 오르면 매수
buy_stop = await sugar.buy_stop(price=1.0870)
```

**실수 3: 가짜 돌파**
```python
# 가격이 STOP 수준을 건드린 다음 반전
# 1.0870에서 주문이 발동된 후 가격이 1.0850으로 하락
# 결과: 즉시 손실

# 1.0870에 STOP 주문 배치
ticket = await sugar.buy_stop(price=1.0870)
# 가격이 1.0871로 급등 (주문 발동)
# 가격이 1.0850으로 되돌아감 (손실)
```

**해결책:** 완충 여유를 두고 중요한 수준 너머에 STOP을 배치하세요
```python
# 저항선 너머에 완충 여유 추가
resistance = 1.0870
buffer = 0.0005  # 5 pips 완충

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## 유용한 팁

**팁 1: Stop Loss와 결합**
```python
# 즉각적인 SL 계획과 함께 BUY STOP 배치
stop_price = 1.0870
stop_loss = 1.0850  # 진입보다 20 pips 아래

# 주문 배치
ticket = await sugar.buy_stop(price=stop_price)

# 주문이 체결된(포지션이 된) 후 SL 추가
# 포지션이 열리면 모니터링하고 수정
```

**팁 2: 일일 고점과 함께 사용**
```python
# 돌파 전략: 어제 고점 위에서 매수
yesterday_high = 1.0865

# 5 pips 위에 BUY STOP 배치
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 함께 보기

- [sell_stop](sell_stop.md) - SELL STOP 예약 주문 배치
- [buy_limit](buy_limit.md) - BUY LIMIT 예약 주문 배치
- [buy_market](buy_market.md) - BUY 포지션 즉시 열기
