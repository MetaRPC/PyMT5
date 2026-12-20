# SL/TP와 함께 BUY LIMIT 배치 (`buy_limit_with_sltp`)

> **Sugar 메서드:** Stop Loss 및 Take Profit과 함께 BUY LIMIT 예약 주문을 배치합니다.

**API 정보:**

* **메서드:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **반환:** 주문 ticket 번호 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | 예 | `0.0` | LIMIT 가격 (현재 ASK보다 낮아야 함) |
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

- 현재 가격보다 낮게 BUY LIMIT 주문을 배치합니다
- 예약 주문에 SL/TP를 설정합니다
- 주문이 체결되면 SL/TP가 자동으로 활성화됩니다
- 절대 가격과 진입가로부터의 pips를 모두 지원합니다

**주요 동작:**

- BUY LIMIT 가격은 현재 ASK보다 낮아야 합니다
- SL/TP는 (현재 가격이 아니라) 진입가를 기준으로 계산됩니다
- BUY: SL은 진입가 아래, TP는 진입가 위
- pips 계산은 진입가를 기준으로 사용합니다
- 가격에 도달할 때까지 주문은 대기 상태로 유지됩니다

---

## ⚡ 내부 동작

```
MT5Sugar.buy_limit_with_sltp()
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
3. 진입가로부터 SL/TP를 계산합니다: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. TMT5_ORDER_TYPE_BUY_LIMIT 및 SL/TP와 함께 OrderSendRequest를 생성합니다
5. Service → Account → gRPC를 통해 주문을 보냅니다
6. 주문 ticket을 반환하며, 주문은 대기 상태로 유지됩니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `buy_limit_with_sltp()`를 사용하세요:**

- 자동 리스크 관리와 함께 더 낮은 가격에 매수하려는 경우
- 미리 정의된 SL/TP로 진입을 계획할 때
- 보호와 함께하는 저점 매수 전략
- 시장이 움직이기 전에 주문을 설정할 때

**사용하지 말아야 할 경우:**

- 즉각적인 진입이 필요한 경우 (`buy_market_with_sltp()` 사용)
- 주문 체결 후 SL/TP를 수정하려는 경우
- 가격이 LIMIT 수준에 영영 도달하지 않을 수 있는 경우

---

## 🔗 예제

### 예제 1: pips 보호와 함께 저점 매수

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 ASK: 1.0850
    # SL/TP와 함께 1.0840에 BUY LIMIT 배치
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 1.0840 진입가보다 50 pips 아래
        tp_pips=100,  # 1.0840 진입가보다 100 pips 위
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT 주문: #{ticket} at 1.0840")
    print(f"체결 시: SL=1.0790, TP=1.0940")
```

### 예제 2: 지지 수준 진입

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0820의 지지선
    support = 1.0820

    # 절대 SL/TP와 함께 지지선에 BUY LIMIT 배치
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # 지지선보다 30 pips 아래 SL
        tp=support + 0.0100,  # 100 pips 위 TP
        comment="Support bounce"
    )

    print(f"지지선 {support}에 주문: #{ticket}")
```

### 예제 3: 보호와 함께하는 그리드 트레이딩

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 ASK: 1.0850
    # 아래쪽에 BUY LIMIT 주문 그리드 배치
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"그리드 주문 #{ticket} at {entry_price}")

    print(f"총 그리드 주문: {len(tickets)}")
```

---

## 흔한 실수

**실수 1: SL/TP 계산에 현재 가격 사용**
```python
# 잘못됨: 현재 가격으로부터 SL/TP 계산
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# 오류: SL/TP는 현재 가격(1.0850)이 아니라 진입가(1.0840)를 기준으로 해야 함
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # 잘못됨: 현재 가격 기준
    tp=ask + 0.0100   # 잘못됨: 현재 가격 기준
)
```

**해결책:** 진입가로부터 SL/TP를 계산하거나 pips를 사용하세요
```python
entry_price = 1.0840

# 옵션 1: pips 사용 (진입가로부터 자동 계산)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# 옵션 2: 진입가로부터 계산
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # 진입가로부터
    tp=entry_price + 0.0100   # 진입가로부터
)
```

**실수 2: 진입가가 현재 ASK보다 높음**
```python
# 오류: BUY LIMIT는 현재 가격보다 낮아야 합니다
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # 현재 ASK보다 높음
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**해결책:** LIMIT 가격이 현재 ASK보다 낮은지 확인하세요
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (아래)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**실수 3: SL/TP 방향을 잊음**
```python
# 오류: SL이 진입가 위, TP가 진입가 아래 (거꾸로!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # 잘못됨: 진입가 위
    tp=1.0830   # 잘못됨: 진입가 아래
)
```

**해결책:** BUY = SL은 아래, TP는 위
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # 진입가 아래
    tp=entry + 0.0100   # 진입가 위
)
```

---

## 유용한 팁

**팁 1: 깔끔한 주문을 위해 pips 사용**
```python
# pips는 진입가로부터 올바른 SL/TP를 자동으로 계산함
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # 1.0790이 됨
    tp_pips=100,  # 1.0940이 됨
    comment="Clean setup"
)
```

**팁 2: 알려진 수준보다 앞서 주문 배치**
```python
# 경제 캘린더: 1.0820의 지지선
# 시장이 수준에 도달하기 전에 주문 배치
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# 주문은 가격이 1.0820으로 떨어질 때까지 대기함
```

**팁 3: 나중에 주문 상태 확인**
```python
# 주문 배치
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# 이후: 체결되었는지 확인
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"주문 #{ticket} 체결됨, 이제 포지션임")
        break

if not filled:
    print(f"주문 #{ticket}은 아직 대기 중")
```

---

## 📚 함께 보기

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SL/TP와 함께 SELL LIMIT
- [buy_market_with_sltp](buy_market_with_sltp.md) - SL/TP와 함께 시장가로 BUY
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - SL/TP 없이 BUY LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 체결 후 SL/TP 수정
