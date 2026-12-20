# 열린 모든 포지션 조회 (`get_open_positions`)

> **Sugar 메서드:** 현재 열려 있는 모든 포지션의 목록을 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_open_positions()`
* **반환값:** 포지션 객체 목록
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_open_positions(self)
```

---

## 🔽 입력 파라미터

없음

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `list[PositionInfo]` | 열린 모든 포지션의 목록 (없으면 빈 목록) |

---

## 🏛️ 핵심 사항

**기능:**

- 현재 열려 있는 모든 포지션을 터미널에서 가져옵니다
- Python 목록으로 반환합니다
- 각 포지션은 전체 정보를 담고 있습니다 (ticket, symbol, volume, profit 등)
- 열린 포지션이 없으면 빈 목록을 반환합니다

**주요 동작:**

- 요약이 아닌 실제 포지션 객체를 반환합니다
- 목록이 비어 있을 수 있습니다 (포지션 없음)
- 각 포지션에는 다음이 있습니다: ticket, symbol, type, volume, price_open, profit, sl, tp 등
- 기본 정렬 모드(0)로 정렬됩니다

---

## ⚡ 내부 동작

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**호출 체인:**

1. Sugar가 sort_mode=0으로 Service.get_opened_orders()를 호출합니다
2. Service가 Account.opened_orders()로 전달합니다
3. Account가 터미널로 gRPC 요청을 보냅니다
4. 터미널이 열린 모든 포지션을 반환합니다
5. Sugar가 position_infos를 Python 목록으로 변환합니다
6. 목록을 반환합니다 (비어 있을 수 있음)

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## 사용 시점

**다음과 같은 경우에 `get_open_positions()`를 사용하세요:**

- 모든 포지션을 순회해야 할 때
- 포지션 상세 정보를 확인할 때
- 커스텀 포지션 필터를 만들 때
- 모든 활성 거래를 모니터링할 때

**사용하지 말아야 할 경우:**

- 포지션 개수만 필요할 때 (`count_open_positions()` 사용)
- 포지션 존재 여부만 확인할 때 (`has_open_position()` 사용)
- 특정 포지션만 필요할 때 (`get_position_by_ticket()` 사용)

---

## 🔗 예제

### 예제 1: 모든 포지션 나열

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 모든 포지션 가져오기
    positions = await sugar.get_open_positions()

    if not positions:
        print("열린 포지션 없음")
    else:
        print(f"열린 포지션: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"수익: ${pos.profit:.2f}")

# 출력:
# 열린 포지션: 3
# #123456: EURUSD 0.1 lots, 수익: $12.50
# #123457: GBPUSD 0.05 lots, 수익: -$5.30
# #123458: USDJPY 0.2 lots, 수익: $25.80
```

### 예제 2: 통계 계산

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # 통계 계산
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"총 포지션: {len(positions)}")
        print(f"총 볼륨: {total_volume} lots")
        print(f"총 수익: ${total_profit:.2f}")
        print(f"수익: {profitable}, 손실: {losing}")
```

### 예제 3: 수익 중인 모든 포지션 종료

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"#{pos.ticket}을(를) ${pos.profit:.2f} 수익으로 종료함")

    print(f"{closed_count}개의 수익 포지션 종료됨")
```

---

## 흔한 실수

**실수 1: 포지션 목록이 절대 비어 있지 않다고 가정함**
```python
# 오류: 포지션이 없으면 크래시
positions = await sugar.get_open_positions()
first_position = positions[0]  # 비어 있으면 IndexError
```

**해결책:** 항상 목록이 비어 있는지 확인하세요
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("열린 포지션 없음")
```

**실수 2: 순회 중에 수정함**
```python
# 오류: 순회하면서 목록 수정
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # 순회 중에 목록이 바뀔 수 있습니다
```

**해결책:** 복사본을 순회하거나 티켓을 먼저 수집하세요
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**실수 3: 포지션 유형을 처리하지 않음**
```python
# 모든 포지션을 BUY로 취급
for pos in positions:
    # pos.type이 SELL일 수 있습니다!
    pass
```

**해결책:** 포지션 유형을 확인하세요
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY 포지션: {pos.symbol}")
    else:  # SELL
        print(f"SELL 포지션: {pos.symbol}")
```

---

## 프로 팁

**팁 1: 여러 기준으로 필터링**
```python
positions = await sugar.get_open_positions()

# 크고 수익 중인 EUR 포지션 가져오기
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"크고 수익 중인 EUR 포지션 {len(eur_profitable)}개 발견")
```

**팁 2: 심볼별 그룹화**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# 심볼별로 포지션 그룹화
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)}개 pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**팁 3: 수익 기준 정렬**

```python
positions = await sugar.get_open_positions()

# 수익 기준 정렬 (내림차순)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("최고 성과:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 참고

- [get_position_by_ticket](get_position_by_ticket.md) - 특정 포지션 조회
- [get_positions_by_symbol](get_positions_by_symbol.md) - 심볼별 필터링
- [count_open_positions](count_open_positions.md) - 포지션 개수 조회
- [has_open_position](has_open_position.md) - 포지션 존재 여부 확인
