# 10분 만에 첫 프로젝트 (Python)

> **실습 빠른 시작** - 작지만 완전한 PyMT5 스크립트를 만듭니다: 연결, 호가 읽기, 리스크 크기 조정으로 거래, 보고.

---

## 0단계: API 키 발급받기

MetaRPC 엔드포인트(`mt5.mrpc.pro:443`)에 연결하려면 API 키를 발급받으세요:

1. [https://mrpc.pro/signup](https://mrpc.pro/signup)에서 무료로 가입하세요.
2. [https://mrpc.pro/my](https://mrpc.pro/my)의 대시보드에서 API 토큰을 생성하세요.
3. 토큰을 준비해 두세요 — `MRPC_API_KEY` 환경 변수로 전달하세요(또는 처음 키 없이 둘러보려면 리터럴 값 `TRIAL`을 전달).

스크립트를 실행하기 전에 셸에서 변수를 설정하세요:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

또한 MT5 **demo** 계좌(로그인 / 비밀번호 / 서버, 예: `MetaQuotes-Demo`)가 필요합니다 — 만들려면 [초보자를 위한 MT5](MT5_For_Beginners.md)를 참고하세요.

---

## 1단계: 프로젝트 설정

3계층 SDK(`MT5Account` → `MT5Service` → `MT5Sugar`)는 저장소와 함께 제공되므로, 저장소를 클론한 뒤 저수준 클라이언트를 설치하세요:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

저장소 루트에 `main.py`를 생성하세요. 모든 호출은 비동기이므로 전체 스크립트는 `asyncio.run(...)` 내부에서 실행됩니다.

---

## 2단계: 연결

PyMT5는 자유롭게 조합할 수 있는 **세 개의 레이어**로 구성됩니다 — 저수준 `MT5Account`(원시 gRPC), 중간 레벨 `MT5Service`(타입이 지정된 객체), 고수준 `MT5Sugar`(한 줄 헬퍼). 이 프로젝트는 나머지 둘을 감싸는 친근한 **Sugar** 레이어를 사용합니다:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # 저수준 클라이언트 생성 (세션 id는 자동으로 생성되어 첨부됨).
    account = MT5Account(
        user=591129415,                  # MT5 로그인
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC gateway 주소
    )

    # Service + Sugar로 감싸고, 모든 헬퍼에 기본 심볼 지정.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # 브로커/클러스터 이름으로 연결 (위의 자격 증명 사용).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("연결됨?", sugar.is_connected())
```

> 비밀 값을 하드코딩하고 싶지 않으신가요? `user` / `password`를 환경 변수에서 읽고, API 키는 `MRPC_API_KEY`로 전달하세요(또는 빠른 키 없는 테스트에는 `TRIAL`). [시작하기 → API 키](GETTING_STARTED.md)를 참고하세요.

---

## 3단계: 시장 살펴보기

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()`는 `.bid`, `.ask`, `.spread`(ask − bid, 가격 단위), `.time`을 가진 `PriceInfo`를 반환합니다.

---

## 4단계: 리스크 크기 조정으로 거래

SDK가 포지션 크기를 계산하도록 하세요 — 20-pip stop에 걸쳐 잔고의 1%를 리스크하고, 40-pip 목표를 설정:

```python
    # 거래 크기 산정: 20-pip stop에 걸쳐 잔고의 1% 리스크.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # 브로커에 아무것도 보내기 전 사전 점검.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"거래 불가: {reason}")

    # pip으로 표현된 SL/TP가 있는 시장가 BUY.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"개설됨 #{ticket}, {lots} lots")
```

`can_open_position()`은 `(can_open, reason)` 튜플을 반환하고; `buy_market_with_pips()`는 **포지션 티켓**을 반환합니다.

---

## 5단계: 관리 및 보고

```python
    print("열린 포지션:", await sugar.count_open_positions())
    print("변동 P/L:", await sugar.get_total_profit())

    # demo를 위한 정리 — 우리가 연 것을 모두 청산.
    await sugar.close_all_positions()

    # 포지션 이력에서 바로 가져온 일일 요약.
    stats = await sugar.get_daily_stats()
    print(f"오늘: {stats.deals_count} 체결, 순 {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()`는 청산한 포지션 수를 반환하고; `get_daily_stats()`는 `.deals_count`, `.profit`, `.volume`, `.commission`, `.swap`을 가진 `DailyStats`를 반환합니다.

---

## 6단계: 실행

```bash
python main.py
```

연결 플래그, 실시간 호가, 개설된 티켓, 일일 요약이 보일 것입니다. 예:

```
연결됨? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
개설됨 #123456789, 0.5 lots
열린 포지션: 1
변동 P/L: -0.17
오늘: 1 체결, 순 -0.02
```

---

## 🚀 다음 단계

축하합니다! 연결 → 호가 → 거래 → 보고의 완전한 루프를 만들었습니다. 다음으로:

- 실시간 가격 스트리밍 → **[gRPC 스트리밍](GRPC_STREAM_MANAGEMENT.md)**.
- 전략 루프 → **[Strategies 개요](../Strategies/Strategies.Master.Overview.md)**.
- 모든 헬퍼 → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62개 메서드 + 7개 프로퍼티).
- 전체 터미널 API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43개 메서드).
