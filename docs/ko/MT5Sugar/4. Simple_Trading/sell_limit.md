# SELL LIMIT 주문 배치 (`sell_limit`)

> **Sugar 메서드:** 현재 가격보다 높게 매도하기 위해 SELL LIMIT 예약 주문을 배치합니다.

**API 정보:**

* **메서드:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **반환:** 주문 ticket 번호 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def sell_limit(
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
| `price` | `float` | 예 | `0.0` | LIMIT 가격 (현재 BID보다 높아야 함) |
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

- SELL LIMIT 예약 주문을 생성합니다
- BID 가격이 지정된 수준으로 상승하면 주문이 발동됩니다
- 발동되면 자동으로 SELL 포지션으로 전환됩니다
- 발동되거나 취소될 때까지 주문은 대기 상태로 유지됩니다

**주요 동작:**

- SELL LIMIT 가격은 현재 BID보다 높아야 합니다
- 주문은 지정 가격 또는 그보다 유리한 가격에서만 체결됩니다
- 더 높은 가격에 매도하는 데 사용됩니다 (반등 매도)
- 슬리피지를 사용하지 않습니다 (LIMIT 주문은 정확한 가격에 체결됨)

---

## ⚡ 내부 동작

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 TMT5_ORDER_TYPE_SELL_LIMIT로 OrderSendRequest를 생성합니다
2. Sugar가 request와 함께 Service.place_order()를 호출합니다
3. Service가 Account.order_send()로 전달합니다
4. Account가 터미널에 gRPC 요청을 보냅니다
5. Sugar가 returned_code == 10009(TRADE_RETCODE_DONE)를 검증합니다
6. result.order에서 주문 ticket을 반환합니다
7. 가격에 도달할 때까지 주문은 터미널에서 대기 상태로 유지됩니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `sell_limit()`을 사용하세요:**

- 더 높은 가격에 매도하려는 경우 (반등 대기)
- 가격이 수준에 도달하기 전에 진입을 계획할 때
- 가격이 오른 다음 하락할 것으로 예상할 때 (고점 매도)
- 반등 매도 전략을 구현할 때

**사용하지 말아야 할 경우:**

- 즉각적인 포지션이 필요한 경우 (`sell_market()` 사용)
- 현재 가격보다 낮게 매도하려는 경우 (`sell_stop()` 사용)
- 가격이 LIMIT 수준에 영영 도달하지 않을 수 있는 경우 (시장가 주문 고려)

---

## 🔗 예제

### 예제 1: 기본 Sell Limit 주문

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 BID: 1.0850
    # 1.0860(현재 가격보다 높음)에 SELL LIMIT 배치
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT 주문 배치됨: #{ticket}")

# 출력:
# SELL LIMIT 주문 배치됨: #123456792
```

### 예제 2: 이익 실현 목표

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 먼저 BUY 포지션 열기
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY 포지션: #{buy_ticket}")

    # 이익 실현 목표로 SELL LIMIT 주문 설정
    # 현재 가격: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # 30 pips 이익 실현: 0.1 lot
        (0.1, bid + 0.0050),  # 50 pips 이익 실현: 0.1 lot
        (0.1, bid + 0.0100)   # 100 pips 이익 실현: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"이익 목표 #{ticket} at {price}")
```

### 예제 3: 저항 수준에서 매도

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 알려진 저항 수준
    resistance = 1.0900

    # 현재 가격
    bid = await sugar.get_bid()

    # 저항선보다 아래일 때만 주문 배치
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"저항선 {resistance}에 SELL LIMIT: #{ticket}")

        # 저항선까지의 거리
        pips_away = (resistance - bid) / 0.0001
        print(f"저항선까지 {pips_away:.1f} pips 남음")
    else:
        print("이미 저항 수준 위에 있음")
```

---

## 흔한 실수

**실수 1: 현재 BID보다 낮은 가격**
```python
# 오류: SELL LIMIT는 현재 가격보다 높아야 합니다
# 현재 BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # 현재 가격보다 낮음
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**해결책:** LIMIT 가격이 현재 BID보다 높은지 확인하세요
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (현재보다 높음)
ticket = await sugar.sell_limit(price=limit_price)
```

**실수 2: BUY 청산과 혼동**
```python
# 잘못됨: SELL LIMIT가 BUY 포지션을 청산할 것이라고 생각
buy_ticket = await sugar.buy_market()

# 이것은 BUY 포지션을 청산하지 않습니다
# 새 SELL LIMIT 예약 주문을 생성합니다
sell_ticket = await sugar.sell_limit(price=1.0870)

# BUY 포지션을 청산하려면 다음을 사용하세요:
await sugar.close_position(buy_ticket)
```

**실수 3: 현재 가격에서 너무 멀리**
```python
# 가격이 너무 멀면 주문이 영영 체결되지 않을 수 있음
bid = await sugar.get_bid()  # 1.0850

# 500 pips 위에 배치 (도달하지 않을 수 있음)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# 주문이 무기한 대기 상태로 머무름
```

**해결책:** 현실적인 가격 목표를 사용하세요
```python
bid = await sugar.get_bid()

# 합리적인 목표: 20~50 pips 위
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## 유용한 팁

**팁 1: 그리드 매도 전략**
```python
# 현재 가격 위에 여러 SELL LIMIT 주문 배치
bid = await sugar.get_bid()

# 10 pips마다 그리드 생성
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"그리드 수준 {i}: {price}")
```

**팁 2: 지지/저항과 결합**
```python
# 기술적 분석: 저항선에 주문 배치
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# 위쪽의 가장 가까운 저항선에 SELL LIMIT 배치
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"저항선에 주문 배치됨: {level}")
        break
```

---

## 📚 함께 보기

- [buy_limit](buy_limit.md) - BUY LIMIT 예약 주문 배치
- [sell_stop](sell_stop.md) - SELL STOP 예약 주문 배치
- [sell_market](sell_market.md) - SELL 포지션 즉시 열기
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SL/TP와 함께 SELL LIMIT
