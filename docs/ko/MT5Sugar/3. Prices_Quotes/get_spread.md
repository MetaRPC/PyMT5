# Spread 가져오기 (`get_spread`)

> **Sugar 메서드:** 현재 Spread(ASK - BID)를 가격 단위로 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_spread(symbol)`
* **반환:** Spread (`float`, pips가 아니라 가격 단위)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 거래 심볼 (예: "EURUSD"). None이면 default_symbol 사용 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `spread` | `float` | 가격 단위의 현재 Spread (ASK - BID) |

---

## 🏛️ 핵심 사항

* **무엇인가:** Spread = ASK - BID, 거래당 브로커의 수수료입니다.
* **왜 필요한가:** 거래 비용 평가, 저Spread 시간대 선택.
* **공식:** Spread (pips) = (ASK - BID) × 10000 (EURUSD의 경우)

---

## ⚡ 내부 동작

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**계산:** Sugar 계층이 `tick.ask - tick.bid`를 계산합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 사용 시점

**비용 분석** - 거래 수수료 이해

**거래 타이밍** - 저Spread 기간 선택

**브로커 비교** - 체결 비용 비교

**스캘핑** - 단기 전략에 매우 중요

**리스크 계산** - Spread를 P&L에 반영

---

## 🔗 사용 예제

### 1) 현재 Spread 확인

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # pips로 변환

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# 출력: Spread (pips): 1.2
```

---

### 2) 거래 전 낮은 Spread 대기

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"좋은 Spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread가 너무 높음: {spread_pips:.1f} pips - 대기")
```

---

### 3) 본전 가격 계산

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# ASK에 매수한 후 본전이 되려면 가격이 Spread만큼 올라야 함
breakeven = ask + spread

print(f"진입 (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"본전:   {breakeven:.5f}")
print(f"움직여야 함:    수익을 내려면 {spread * 10000:.1f} pips")
```

---

## 관련 메서드

**가격 메서드:**

* `get_bid()` - BID 가격
* `get_ask()` - ASK 가격
* `get_price_info()` - Spread를 포함한 완전한 가격 데이터
* `get_symbol_info()` - 일반적인 Spread를 포함한 심볼 파라미터

**수동 계산:**

```python
# 메서드가 이것을 자동으로 반환합니다:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# 또는 get_spread()를 직접 사용:
spread = await sugar.get_spread("EURUSD")
```

---

## 흔한 실수

### 1) 가격 단위와 pips 혼동

```python
# 잘못됨 - Spread는 pips가 아니라 가격 단위입니다
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # 틀림! 1.2가 아니라 0.00012를 표시함

# 올바름 - pips로 변환
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) 수익 계산에서 Spread를 고려하지 않음

```python
# 잘못됨 - Spread 무시
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Spread를 고려하지 않음!

# 올바름 - Spread가 이미 반영됨
# ASK에 매수하고 BID에 매도하면 Spread가 자동 비용입니다
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Spread 비용 포함
```

---

## 유용한 팁

1. **시간대에 따라 변함** - 유동성이 낮을 때(뉴스, 시장 개장/마감) Spread가 증가합니다

2. **낮을수록 좋음** - 일반적인 EURUSD Spread: 0.5~2 pips

3. **숨은 비용** - Spread는 진입과 청산 모두 매 거래마다 지불됩니다

4. **스캘핑의 적** - 높은 Spread는 단기 거래를 수익 없게 만듭니다

5. **get_price_info() 사용** - BID, ASK, Spread를 한 번의 호출로 가져오기

---

## 📚 함께 보기

- [get_bid](get_bid.md) - BID 가격 가져오기
- [get_ask](get_ask.md) - ASK 가격 가져오기
- [get_price_info](get_price_info.md) - BID, ASK, Spread를 함께 가져오기
