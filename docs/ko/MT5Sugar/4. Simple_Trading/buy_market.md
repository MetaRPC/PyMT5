# 시장가로 BUY 포지션 열기 (`buy_market`)

> **Sugar 메서드:** 현재 시장 가격으로 BUY 포지션을 한 번의 호출로 엽니다.

**API 정보:**

* **메서드:** `sugar.buy_market(symbol, volume, comment, magic)`
* **반환:** 포지션 ticket 번호 (`int`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def buy_market(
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

- 터미널에서 현재 ASK 가격을 가져옵니다
- BUY 시장가 주문 request를 생성합니다
- 10 points 슬리피지 허용치로 주문을 체결합니다
- 성공 시 ticket 번호를 반환합니다

**주요 동작:**

- BUY = 가격이 오를 때 수익
- ASK 가격(더 높은 가격)을 사용합니다
- 기본 슬리피지: 10 points
- 주문이 실패하면 예외를 발생시킵니다
- 포지션이 시장가로 즉시 열립니다

---

## ⚡ 내부 동작

```
MT5Sugar.buy_market()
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
2. Sugar가 TMT5_ORDER_TYPE_BUY로 OrderSendRequest를 생성합니다
3. Sugar가 request와 함께 Service.place_order()를 호출합니다
4. Service가 Account.order_send()로 전달합니다
5. Account가 터미널에 gRPC 요청을 보냅니다
6. Sugar가 returned_code == 10009(TRADE_RETCODE_DONE)를 검증합니다
7. result.order에서 ticket 번호를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 사용 시점

**다음과 같은 경우에 `buy_market()`을 사용하세요:**

- 가격이 상승할 것으로 예상할 때
- 즉각적인 포지션 체결이 필요할 때
- SL이나 TP가 필요 없을 때 (간단한 진입)
- 기본적인 거래 전략을 구축할 때

**사용하지 말아야 할 경우:**

- 진입 시 SL/TP가 필요한 경우 (`buy_market_with_sltp()` 사용)
- 특정 가격에 진입하려는 경우 (`buy_limit()` 또는 `buy_stop()` 사용)
- 시장이 마감되었거나 유동성이 없는 경우
- 가격이 너무 빠르게 움직이는 경우 (예약 주문 고려)

---

## 🔗 예제

### 예제 1: 기본 BUY 포지션

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 기본 볼륨(0.01 lot)으로 BUY 포지션 열기
    ticket = await sugar.buy_market()
    print(f"포지션 열림: #{ticket}")

# 출력:
# 포지션 열림: #123456789
```

### 예제 2: 사용자 지정 파라미터로 BUY

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD에서 0.1 lot BUY 포지션 열기
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### 예제 3: 오류 처리

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"성공! Ticket: {ticket}")

        # 거래 후 현재 잔고 가져오기
        balance = await sugar.get_balance()
        print(f"새 잔고: ${balance}")

    except RuntimeError as e:
        print(f"주문 실패: {e}")
        # 실패 처리 (예: 증거금 부족, 시장 마감)
```

---

## 흔한 실수

**실수 1: 심볼을 지정하지 않음**
```python
# 오류: 기본 심볼이 설정되지 않음
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # ValueError 발생
```

**해결책:** 항상 기본값을 설정하거나 심볼을 명시적으로 전달하세요
```python
# 옵션 1: 기본값 설정
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# 옵션 2: 명시적으로 전달
ticket = await sugar.buy_market(symbol="EURUSD")
```

**실수 2: 증거금 부족**
```python
# 오류: 계좌 증거금이 허용하는 것보다 큰 포지션을 열려고 시도
try:
    ticket = await sugar.buy_market(volume=10.0)  # 너무 큼
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**해결책:** 거래 전에 여유 증거금을 확인하세요
```python
free_margin = await sugar.get_free_margin()
# 여유 증거금을 기준으로 안전한 볼륨 계산
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**실수 3: 시장 마감**
```python
# 오류: 주말이나 공휴일에 거래하려고 시도
try:
    ticket = await sugar.buy_market()  # 시장 마감
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**해결책:** 거래 시간을 확인하거나 적절히 처리하세요
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("시장 마감, 나중에 재시도")
    else:
        raise
```

---

## 유용한 팁

**팁 1: 이후 작업을 위해 ticket 저장**
```python
# 포지션을 열고 ticket 저장
ticket = await sugar.buy_market(volume=0.1)

# 이후: 이 특정 포지션 청산
await sugar.close_position(ticket)
```

**팁 2: magic number로 거래 그룹화**
```python
# 전략 1 거래는 magic 1000 사용
ticket1 = await sugar.buy_market(magic=1000)

# 전략 2 거래는 magic 2000 사용
ticket2 = await sugar.buy_market(magic=2000)

# magic number로 필터링하여 전략 1 거래만 청산
```

**팁 3: 열기 전에 가격 확인**
```python
# 진입 가격이 합리적인지 검증
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Spread가 합리적일 때만 거래
if spread < 0.0005:  # EURUSD의 경우 5 pips
    ticket = await sugar.buy_market()
else:
    print(f"Spread가 너무 넓음: {spread}")
```

---

## 📚 함께 보기

- [sell_market](sell_market.md) - 시장가로 SELL 포지션 열기
- [buy_limit](buy_limit.md) - BUY LIMIT 예약 주문 배치
- [buy_stop](buy_stop.md) - BUY STOP 예약 주문 배치
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP와 함께 BUY 열기
- [close_position](../6.%20Position_Management/close_position.md) - ticket으로 포지션 청산
