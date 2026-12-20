# BID 가격 가져오기 (`get_bid`)

> **Sugar 메서드:** 심볼의 현재 BID 가격을 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_bid(symbol)`
* **반환:** BID 가격 (`float`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 거래 심볼 (예: "EURUSD"). None이면 default_symbol 사용 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `bid` | `float` | 현재 BID 가격 |

---

## 🏛️ 핵심 사항

* **무엇인가:** BID 가격 - 매도(롱 청산 / 숏 진입)할 수 있는 가격입니다.
* **왜 필요한가:** 현재 시장 가격 확인, 진입/청산 지점 계산.
* **기억하세요:** 항상 BID < ASK (Spread = ASK - BID)

---

## ⚡ 내부 동작

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**일어나는 일:**

1. **Sugar 계층:** 심볼을 검증하고 tick에서 bid 필드를 추출합니다
2. **Service 계층:** SymbolTick dataclass를 반환합니다
3. **Account 계층:** 마지막 tick을 가져오는 gRPC 호출
4. **결과:** 현재 BID 가격

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 사용 시점

**롱 포지션 청산** - BID 가격에 매도

**숏 포지션 진입** - 숏의 진입 가격

**가격 모니터링** - 현재 시장 가격 추적

**Spread 계산** - BID와 ASK 비교

**주문 검증** - 가격이 유리한지 확인

---

## 🔗 사용 예제

### 1) 현재 BID 가격 가져오기

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# 출력: EURUSD BID: 1.08530
```

---

### 2) 롱 청산 전 가격이 유리한지 확인

```python
# 1.08000에 롱 포지션을 보유 중
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"목표 도달! 수익: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"대기 중... 현재 수익: {profit_pips:.1f} pips")
```

---

### 3) Spread 계산

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # pips로 변환

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## 관련 메서드

**가격 메서드:**

* `get_ask()` - ASK 가격 (매수 가격)
* `get_spread()` - 포인트 단위의 Spread
* `get_price_info()` - 완전한 가격 데이터 (BID, ASK, Spread, 시간)
* `wait_for_price()` - 가격 갱신 대기

**BID vs ASK:**

```python
# BID = 매도하는 가격 (롱 청산, 숏 진입)
bid = await sugar.get_bid("EURUSD")

# ASK = 매수하는 가격 (롱 진입, 숏 청산)
ask = await sugar.get_ask("EURUSD")

# Spread = 브로커의 수수료
spread = ask - bid
```

---

## 흔한 실수

### 1) ASK가 필요한데 BID 사용

```python
# 잘못됨 - 롱 포지션 진입에 BID 사용
bid = await sugar.get_bid("EURUSD")
# 롱 포지션은 BID가 아니라 ASK에서 열립니다!

# 올바름 - 롱 진입에는 ASK 사용
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) 심볼을 지정하지 않음

```python
# 잘못됨 - 기본 심볼이 설정되지 않음
sugar = MT5Sugar(service)  # default_symbol 없음
bid = await sugar.get_bid()  # ValueError!

# 올바름 - 심볼을 지정하거나 기본값을 설정
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # 작동함
# 또는
bid = await sugar.get_bid("EURUSD")  # 항상 작동함
```

---

## 유용한 팁

1. **롱 청산에는 BID** - BID 가격에 매도합니다

2. **숏 진입에는 BID** - 숏 진입은 BID에서

3. **항상 ASK보다 낮음** - BID + Spread = ASK

4. **get_price_info() 사용** - BID, ASK, Spread를 한 번에 가져오기

5. **실시간으로 갱신됨** - 가격은 매 tick마다 변합니다

---

## 📚 함께 보기

- [get_ask](get_ask.md) - ASK 가격 가져오기
- [get_spread](get_spread.md) - bid-ask Spread 가져오기
- [get_price_info](get_price_info.md) - BID, ASK, Spread를 함께 가져오기
