# SL/TP와 함께 BUY 포지션 열기 (`buy_market_with_sltp`)

> **Sugar 메서드:** 시장가로 BUY 포지션을 Stop Loss 및 Take Profit과 함께 한 번의 호출로 엽니다.

**API 정보:**

* **메서드:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **반환:** 포지션 ticket 번호 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def buy_market_with_sltp(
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

- 현재 ASK 가격으로 BUY 포지션을 엽니다
- Stop Loss와 Take Profit을 자동으로 설정합니다
- 절대 가격과 pips 표기법을 모두 지원합니다
- 심볼의 point 값을 사용하여 pips로부터 SL/TP를 계산합니다

**주요 동작:**

- BUY: SL은 진입가 아래, TP는 진입가 위
- 절대 가격(sl, tp) 또는 pips(sl_pips, tp_pips)를 사용할 수 있습니다
- pips 계산: `price ± (pips × point × 10)`
- pips를 사용하면 심볼 정보를 가져옵니다
- 기본 슬리피지: 10 points

---

## ⚡ 내부 동작

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar가 현재 tick(ASK 가격)을 가져옵니다
2. sl_pips나 tp_pips가 제공되면 point 값을 위해 심볼 정보를 가져옵니다
3. SL/TP 가격을 계산합니다: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. stop_loss 및 take_profit 필드와 함께 OrderSendRequest를 생성합니다
5. Service → Account → gRPC를 통해 주문을 보냅니다
6. 성공 시 ticket 번호를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `buy_market_with_sltp()`를 사용하세요:**

- 진입 시점부터 리스크 관리가 필요할 때 (SL/TP 필수)
- SL/TP를 pips로 설정하려는 경우 (가격 계산보다 쉬움)
- 고정 리스크/보상으로 자동화 전략을 구현할 때
- 포지션을 즉시 보호와 함께 열어야 할 때

**사용하지 말아야 할 경우:**

- 나중에 SL/TP를 추가하려는 경우 (`buy_market()` 후 `modify_position_sltp()` 사용)
- 복잡한 주문 수정 로직이 필요한 경우
- 처음에 SL/TP가 필요하지 않은 경우

---

## 🔗 예제

### 예제 1: pips 사용 (권장)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pips SL과 100 pips TP로 BUY 열기
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # 진입가보다 50 pips 아래 Stop Loss
        tp_pips=100,  # 진입가보다 100 pips 위 Take Profit
        comment="1:2 risk/reward"
    )

    print(f"BUY 포지션 열림: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# 출력:
# BUY 포지션 열림: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### 예제 2: 절대 가격 사용

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 현재 가격 가져오기
    ask = await sugar.get_ask()  # 1.0850

    # 특정 SL/TP 가격으로 BUY 열기
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # 1.0800에 Stop Loss
        tp=1.0950,  # 1.0950에 Take Profit
        comment="Support/Resistance levels"
    )

    print(f"BUY @ {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### 예제 3: 리스크 관리 전략

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 고정 리스크: 계좌 잔고의 1%
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% 리스크

    # 50 pip SL을 기준으로 볼륨 계산
    # EURUSD의 경우: 0.1 lot당 1 pip = $1
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # 단순화됨

    # 1:2 리스크/보상으로 열기
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2배 보상
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"포지션: #{ticket}")
    print(f"리스크: ${risk_amount:.2f} (${balance}의 1%)")
    print(f"볼륨: {volume:.2f} lots")
```

---

## 흔한 실수

**실수 1: pips와 가격 혼용**
```python
# 오류: sl/tp와 sl_pips/tp_pips를 섞지 마세요
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # 절대 가격
    tp_pips=100     # pips
)
# 둘 다 사용되어 tp_pips가 tp를 덮어씀
```

**해결책:** 절대 가격 또는 pips 중 하나만 사용하세요
```python
# 옵션 1: 모두 pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# 옵션 2: 모두 절대 가격
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**실수 2: BUY의 SL/TP 방향 오류**
```python
# 오류: SL이 진입가 위, TP가 진입가 아래 (거꾸로!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # 잘못됨: SL이 진입가 위
    tp=1.0800   # 잘못됨: TP가 진입가 아래
)
# 주문이 실패하거나 즉시 발동될 가능성이 높음
```

**해결책:** BUY: SL은 아래, TP는 위임을 기억하세요
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # 올바름: SL이 진입가 아래 (50 pips)
    tp=1.0950   # 올바름: TP가 진입가 위 (100 pips)
)
```

**실수 3: SL/TP가 진입가에 너무 가까움**
```python
# 오류: 브로커의 최소 stop 레벨을 지키지 않음
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # 너무 가까움 (브로커 최소는 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**해결책:** 브로커의 최소 stop 레벨을 확인하세요
```python
# 합리적인 SL/TP 거리를 사용
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # 브로커 최소보다 큼
    tp_pips=40
)
```

---

## 유용한 팁

**팁 1: 빠른 1:2 리스크/보상 비율**
```python
# 1:2 R/R을 위해 TP를 SL의 2배로 설정
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**팁 2: 여러 심볼에 걸쳐 일관된 리스크를 위해 pips 사용**
```python
# 동일한 pip 값이 다양한 심볼에 걸쳐 작동함
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} 포지션: #{ticket}")
```

**팁 3: 실제 리스크 금액 계산**
```python
# 거래 전에 실제 달러 리스크 확인
sl_pips = 50
volume = 0.1

# EURUSD의 경우: 0.1 lot당 1 pip ≈ $1
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"{sl_pips} pip SL로 {volume} lots에 대한 리스크: ${risk_dollars}")

if risk_dollars <= 100:  # 최대 리스크 확인
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 함께 보기

- [sell_market_with_sltp](sell_market_with_sltp.md) - SL/TP와 함께 SELL 열기
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP와 함께 BUY LIMIT
- [buy_market](../4.%20Simple_Trading/buy_market.md) - SL/TP 없이 BUY 열기
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 개설 후 SL/TP 수정
