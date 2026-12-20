# SELL STOP 주문 배치 (`sell_stop`)

> **Sugar 메서드:** 현재 가격보다 낮게 매도하기 위해 SELL STOP 예약 주문을 배치합니다 (하향 돌파 진입).

**API 정보:**

* **메서드:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **반환:** 주문 ticket 번호 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def sell_stop(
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
| `price` | `float` | 예 | `0.0` | STOP 가격 (현재 BID보다 낮아야 함) |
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

- SELL STOP 예약 주문을 생성합니다
- BID 가격이 지정된 수준으로 하락하면 주문이 발동됩니다
- 발동되면 자동으로 SELL 포지션으로 전환됩니다
- 발동되거나 취소될 때까지 주문은 대기 상태로 유지됩니다

**주요 동작:**

- SELL STOP 가격은 현재 BID보다 낮아야 합니다
- 하향 돌파 거래에 사용됩니다 (가격이 지지선을 깰 때 매도)
- STOP 가격에 도달하면 시장가로 체결됩니다 (정확한 가격이 아님)
- 추세 추종 및 지지선 붕괴 전략에 유용합니다

---

## ⚡ 내부 동작

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 TMT5_ORDER_TYPE_SELL_STOP으로 OrderSendRequest를 생성합니다
2. Sugar가 request와 함께 Service.place_order()를 호출합니다
3. Service가 Account.order_send()로 전달합니다
4. Account가 터미널에 gRPC 요청을 보냅니다
5. Sugar가 returned_code == 10009(TRADE_RETCODE_DONE)를 검증합니다
6. result.order에서 주문 ticket을 반환합니다
7. 가격이 STOP 수준에 도달할 때까지 주문은 대기 상태로 유지됩니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `sell_stop()`을 사용하세요:**

- 지지선 아래 붕괴를 거래할 때
- 하락 추세를 추종할 때 (모멘텀 매도)
- 가격이 방향을 확인할 때만 진입하려는 경우
- 하향 돌파 전략을 구현할 때

**사용하지 말아야 할 경우:**

- 즉각적인 포지션이 필요한 경우 (`sell_market()` 사용)
- 더 높은 가격에 매도하려는 경우 (`sell_limit()` 사용)
- STOP에 도달하기 전에 가격이 반전될 수 있는 경우
- 횡보 시장인 경우 (가짜 하향 돌파)

---

## 🔗 예제

### 예제 1: 기본 하향 돌파 진입

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 BID: 1.0850
    # 1.0830의 지지선
    # 지지선 아래에 SELL STOP 배치
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP 주문 배치됨: #{ticket}")

# 출력:
# SELL STOP 주문 배치됨: #123456794
```

### 예제 2: 여러 지지 수준

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 가격: 1.0850
    # 주요 지지 수준
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # 각 지지선보다 약간 아래에 SELL STOP 배치
        stop_price = support - 0.0005  # 5 pips 아래

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"{stop_price}에 SELL STOP: #{ticket}")

    print(f"총 하향 돌파 주문: {len(tickets)}")
```

### 예제 3: SELL STOP을 이용한 추세 추종

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 저점 가져오기
    bid = await sugar.get_bid()

    # 현재 가격보다 20 pips 아래에 SELL STOP 배치
    # (하락 추세가 지속되는 경우에만 진입)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips 아래

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"{stop_price}에 SELL STOP (하락 추세 확인)")
    print(f"주문: #{ticket}")
```

---

## 흔한 실수

**실수 1: 현재 BID보다 높은 가격**
```python
# 오류: SELL STOP은 현재 가격보다 낮아야 합니다
# 현재 BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # 현재 가격보다 높음
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**해결책:** STOP 가격이 현재 BID보다 낮은지 확인하세요
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (현재보다 낮음)
ticket = await sugar.sell_stop(price=stop_price)
```

**실수 2: SELL STOP과 SELL LIMIT 혼동**
```python
# SELL LIMIT: 현재 가격보다 높게 매도 (더 유리한 가격)
# SELL STOP: 현재 가격보다 낮게 매도 (하향 돌파)

# 현재 가격: 1.0850

# LIMIT: 가격이 1.0870으로 오르면 매도
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: 가격이 1.0830으로 떨어지면 매도
sell_stop = await sugar.sell_stop(price=1.0830)
```

**실수 3: 가짜 하향 돌파**
```python
# 가격이 STOP 수준을 건드린 다음 반전
# 1.0830에서 주문이 발동된 후 가격이 1.0850으로 상승
# 결과: 즉시 손실

# 1.0830에 STOP 주문 배치
ticket = await sugar.sell_stop(price=1.0830)
# 가격이 1.0829로 급락 (주문 발동)
# 가격이 1.0850으로 되돌아감 (손실)
```

**해결책:** 완충 여유를 두고 중요한 수준 너머에 STOP을 배치하세요
```python
# 지지선 너머에 완충 여유 추가
support = 1.0830
buffer = 0.0005  # 5 pips 완충

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## 유용한 팁

**팁 1: 일일 저점과 함께 사용**
```python
# 하향 돌파 전략: 어제 저점 아래에서 매도
yesterday_low = 1.0835

# 5 pips 아래에 SELL STOP 배치
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**팁 2: 여러 시간대와 결합**
```python
# 여러 시간대의 지지선 아래에 SELL STOP 배치
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# 가장 강한(가장 낮은) 지지선 사용
main_support = min(h4_support, h1_support, m15_support)

# 가장 강한 지지선 아래에 배치
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 함께 보기

- [buy_stop](buy_stop.md) - BUY STOP 예약 주문 배치
- [sell_limit](sell_limit.md) - SELL LIMIT 예약 주문 배치
- [sell_market](sell_market.md) - SELL 포지션 즉시 열기

