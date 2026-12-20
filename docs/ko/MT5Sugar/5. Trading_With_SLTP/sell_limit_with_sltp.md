# SL/TP와 함께 SELL LIMIT 배치 (`sell_limit_with_sltp`)

> **Sugar 메서드:** Stop Loss 및 Take Profit과 함께 SELL LIMIT 예약 주문을 배치합니다.

**API 정보:**

* **메서드:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **반환:** 주문 ticket 번호 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `sl` | `Optional[float]` | 아니요 | `None` | SL 가격 (절대 가격) |
| `tp` | `Optional[float]` | 아니요 | `None` | TP 가격 (절대 가격) |
| `sl_pips` | `Optional[float]` | 아니요 | `None` | 진입가로부터 pips 단위의 SL (sl의 대안) |
| `tp_pips` | `Optional[float]` | 아니요 | `None` | 진입가로부터 pips 단위의 TP (tp의 대안) |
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

- 현재 가격보다 높게 SELL LIMIT 주문을 배치합니다
- 예약 주문에 SL/TP를 설정합니다
- 주문이 체결되면 SL/TP가 자동으로 활성화됩니다
- 절대 가격과 진입가로부터의 pips를 모두 지원합니다

**주요 동작:**

- SELL LIMIT 가격은 현재 BID보다 높아야 합니다
- SL/TP는 (현재 가격이 아니라) 진입가를 기준으로 계산됩니다
- SELL: SL은 진입가 위, TP는 진입가 아래
- pips 계산은 진입가를 기준으로 사용합니다
- 가격에 도달할 때까지 주문은 대기 상태로 유지됩니다

---

## ⚡ 내부 동작

```
MT5Sugar.sell_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 진입가 파라미터를 검증합니다
2. sl_pips나 tp_pips가 제공되면 point 값을 위해 심볼 정보를 가져옵니다
3. 진입가로부터 SL/TP를 계산합니다: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. TMT5_ORDER_TYPE_SELL_LIMIT 및 SL/TP와 함께 OrderSendRequest를 생성합니다
5. Service → Account → gRPC를 통해 주문을 보냅니다
6. 주문 ticket을 반환하며, 주문은 대기 상태로 유지됩니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `sell_limit_with_sltp()`를 사용하세요:**

- 자동 리스크 관리와 함께 더 높은 가격에 매도하려는 경우
- 미리 정의된 SL/TP로 진입을 계획할 때
- 보호와 함께하는 반등 매도 전략
- 시장이 움직이기 전에 주문을 설정할 때

**사용하지 말아야 할 경우:**

- 즉각적인 진입이 필요한 경우 (`sell_market_with_sltp()` 사용)
- 주문 체결 후 SL/TP를 수정하려는 경우
- 가격이 LIMIT 수준에 영영 도달하지 않을 수 있는 경우

---

## 🔗 예제

### 예제 1: pips 보호와 함께 반등 매도

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 BID: 1.0850
    # SL/TP와 함께 1.0870에 SELL LIMIT 배치
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 1.0870 진입가보다 50 pips 위
        tp_pips=100,  # 1.0870 진입가보다 100 pips 아래
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT 주문: #{ticket} at 1.0870")
    print(f"체결 시: SL=1.0920, TP=1.0770")
```

### 예제 2: 저항 수준 진입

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

    # 1.0900의 저항선
    resistance = 1.0900

    # 절대 SL/TP와 함께 저항선에 SELL LIMIT 배치
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # 저항선보다 30 pips 위 SL
        tp=resistance - 0.0100,  # 100 pips 아래 TP
        comment="Resistance rejection"
    )

    print(f"저항선 {resistance}에 주문: #{ticket}")
```

### 예제 3: 이익 목표 사다리

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 먼저 SELL 포지션 열기
    sell_ticket = await sugar.sell_market(volume=0.3)

    # 그런 다음 이익 목표로 SELL LIMIT 주문 배치
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: 0.1 청산, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: 0.1 청산, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: 0.1 청산, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"이익 목표 #{ticket} at {entry}")
```

---

## 흔한 실수

**실수 1: 진입가가 현재 BID보다 낮음**
```python
# 오류: SELL LIMIT는 현재 가격보다 높아야 합니다
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # 현재 BID보다 낮음
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**해결책:** LIMIT 가격이 현재 BID보다 높은지 확인하세요
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (위)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**실수 2: SELL의 SL/TP 방향 오류**
```python
# 오류: SL이 진입가 아래, TP가 진입가 위 (거꾸로!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # 잘못됨: 진입가 아래
    tp=1.0900   # 잘못됨: 진입가 위
)
```

**해결책:** SELL = SL은 위, TP는 아래
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # 진입가 위 (1.0920)
    tp=entry - 0.0100   # 진입가 아래 (1.0770)
)
```

**실수 3: 진입가 대신 현재 가격으로부터 계산**
```python
# 잘못됨: SL/TP를 진입가가 아니라 현재 가격 기준으로
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # 잘못됨: 현재 가격으로부터 (1.0900)
    tp=bid - 0.0100   # 잘못됨: 현재 가격으로부터 (1.0750)
)
# 주문이 1.0870에 체결되면 SL이 겨우 30 pips 떨어져 있음!
```

**해결책:** pips를 사용하거나 진입가로부터 계산하세요
```python
entry = 1.0870

# 옵션 1: pips 사용 (자동)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 진입가로부터 50 pips
    tp_pips=100   # 진입가로부터 100 pips
)

# 옵션 2: 진입가로부터 계산
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # 진입가로부터
    tp=entry - 0.0100   # 진입가로부터
)
```

---

## 유용한 팁

**팁 1: 주요 수준에 주문 미리 배치**
```python
# 시장이 저항선에 도달하기 전에 주문 배치
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"{len(tickets)}개의 저항선 주문 배치됨")
```

**팁 2: 진입 거리에 따른 동적 SL**
```python
# 더 가까운 목표에는 더 타이트한 SL
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # 가까운 목표 = 타이트한 SL
    (1.0880, 40),  # 중간 목표 = 중간 SL
    (1.0900, 50)   # 먼 목표 = 넓은 SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**팁 3: 포지션 분할과 결합**
```python
# 작은 포지션을 열고 LIMIT으로 추가
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# 가격이 저항선으로 반등하면 추가
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips 위
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"초기: #{initial}, 추가분: #{add_on}")
```

---

## 📚 함께 보기

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP와 함께 BUY LIMIT
- [sell_market_with_sltp](sell_market_with_sltp.md) - SL/TP와 함께 시장가로 SELL
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SL/TP 없이 SELL LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 체결 후 SL/TP 수정
