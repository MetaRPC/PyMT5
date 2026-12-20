# SL/TP와 함께 SELL 포지션 열기 (`sell_market_with_sltp`)

> **Sugar 메서드:** 시장가로 SELL 포지션을 Stop Loss 및 Take Profit과 함께 한 번의 호출로 엽니다.

**API 정보:**

* **메서드:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **반환:** 포지션 ticket 번호 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | 아니요 | `0.01` | lots 단위의 포지션 볼륨 |
| `sl` | `Optional[float]` | 아니요 | `None` | SL 가격 (절대 가격) |
| `tp` | `Optional[float]` | 아니요 | `None` | TP 가격 (절대 가격) |
| `sl_pips` | `Optional[float]` | 아니요 | `None` | pips 단위의 SL (sl의 대안) |
| `tp_pips` | `Optional[float]` | 아니요 | `None` | pips 단위의 TP (tp의 대안) |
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

- 현재 BID 가격으로 SELL 포지션을 엽니다
- Stop Loss와 Take Profit을 자동으로 설정합니다
- 절대 가격과 pips 표기법을 모두 지원합니다
- 심볼의 point 값을 사용하여 pips로부터 SL/TP를 계산합니다

**주요 동작:**

- SELL: SL은 진입가 위, TP는 진입가 아래
- 절대 가격(sl, tp) 또는 pips(sl_pips, tp_pips)를 사용할 수 있습니다
- pips 계산: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- pips를 사용하면 심볼 정보를 가져옵니다
- 기본 슬리피지: 10 points

---

## ⚡ 내부 동작

```
MT5Sugar.sell_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 현재 tick(BID 가격)을 가져옵니다
2. sl_pips나 tp_pips가 제공되면 point 값을 위해 심볼 정보를 가져옵니다
3. SL/TP 가격을 계산합니다: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. stop_loss 및 take_profit 필드와 함께 OrderSendRequest를 생성합니다
5. Service → Account → gRPC를 통해 주문을 보냅니다
6. 성공 시 ticket 번호를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `sell_market_with_sltp()`를 사용하세요:**

- 진입 시점부터 리스크 관리가 필요할 때 (SL/TP 필수)
- SL/TP를 pips로 설정하려는 경우 (가격 계산보다 쉬움)
- 고정 리스크/보상으로 자동화 전략을 구현할 때
- 정의된 리스크로 가격이 하락할 것으로 예상할 때

**사용하지 말아야 할 경우:**

- 나중에 SL/TP를 추가하려는 경우 (`sell_market()` 후 `modify_position_sltp()` 사용)
- 복잡한 주문 수정 로직이 필요한 경우
- 처음에 SL/TP가 필요하지 않은 경우

---

## 🔗 예제

### 예제 1: pips 사용 (권장)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pips SL과 100 pips TP로 SELL 열기
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # 진입가보다 50 pips 위 Stop Loss
        tp_pips=100,  # 진입가보다 100 pips 아래 Take Profit
        comment="1:2 risk/reward"
    )

    print(f"SELL 포지션 열림: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# 출력:
# SELL 포지션 열림: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### 예제 2: 절대 가격 사용

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 가격 가져오기
    bid = await sugar.get_bid()  # 1.0850

    # 특정 SL/TP 가격으로 SELL 열기
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # 1.0900에 Stop Loss (진입가 위)
        tp=1.0750,  # 1.0750에 Take Profit (진입가 아래)
        comment="Resistance/Support levels"
    )

    print(f"SELL @ {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### 예제 3: 하락 추세 전략

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 하락 추세인지 확인 (단순화됨)
    bid = await sugar.get_bid()

    # 지속을 예상하며 SELL 열기
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # 타이트한 stop
        tp_pips=120,  # 3배 보상
        comment="Downtrend continuation"
    )

    print(f"SELL 포지션: #{ticket}")
    print(f"리스크/보상: 1:3")

    # 포지션 모니터링
    floating_profit = await sugar.get_floating_profit()
    print(f"현재 P&L: ${floating_profit:.2f}")
```

---

## 흔한 실수

**실수 1: SELL의 SL/TP 방향 오류**
```python
# 오류: SL이 진입가 아래, TP가 진입가 위 (거꾸로!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # 잘못됨: SL이 진입가 아래
    tp=1.0900   # 잘못됨: TP가 진입가 위
)
# 주문이 실패하거나 즉시 발동될 가능성이 높음
```

**해결책:** SELL: SL은 위, TP는 아래임을 기억하세요
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # 올바름: SL이 진입가 위 (50 pips)
    tp=1.0750   # 올바름: TP가 진입가 아래 (100 pips)
)
```

**실수 2: BUY와 SELL의 SL/TP 로직 혼동**
```python
# BUY: SL은 아래, TP는 위
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 진입가보다 50 pips 아래
    tp_pips=100  # 진입가보다 100 pips 위
)

# SELL: SL은 위, TP는 아래 (반대!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 진입가보다 50 pips 위
    tp_pips=100  # 진입가보다 100 pips 아래
)
```

**실수 3: 여러 거래에 동일한 절대 가격 사용**
```python
# 오류: 시장이 움직여 예전 SL/TP 가격이 무효
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1시간 후, 가격이 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # 여전히 유효하지만 매우 멀다 (100 pips!)
    tp=1.0750   # 이미 도달! 주문 실패
)
```

**해결책:** 일관된 동작을 위해 pips를 사용하세요
```python
# 현재 가격에 관계없이 작동함
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# 이후에도 여전히 올바르게 작동
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## 유용한 팁

**팁 1: 더 나은 진입을 위해 SELL 추적**
```python
# 가격이 하락 중이면 더 나은 진입을 대기
initial_bid = await sugar.get_bid()  # 1.0850

# 60초 대기
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# 더 나은 진입 (가격 하락)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**팁 2: 저항 수준과 결합**
```python
# 저항선에서 매도하고 SL은 저항선 위
resistance = 1.0900
bid = await sugar.get_bid()

# 저항선 근처일 때만 거래
if abs(bid - resistance) < 0.0010:  # 10 pips 이내
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # 저항선보다 10 pips 위 SL
        tp=resistance - 0.0100,  # 100 pips 아래 TP
        comment="Sell at resistance"
    )
```

**팁 3: 여러 포지션으로 분할 진입**
```python
# 서로 다른 TP 수준으로 여러 SELL 포지션 열기
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"{len(tickets)}개의 분할 포지션 열림")
```

---

## 📚 함께 보기

- [buy_market_with_sltp](buy_market_with_sltp.md) - SL/TP와 함께 BUY 열기
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SL/TP와 함께 SELL LIMIT
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SL/TP 없이 SELL 열기
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 개설 후 SL/TP 수정
