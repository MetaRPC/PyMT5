# MetaRPC SDK 제품군

> PyMT5의 위치 — 그리고 여러 계좌에 걸쳐 전략을 복제하기 위해 **Trade Copier**([PyCopier](https://github.com/MetaRPC/PyCopier))와 어떻게 결합하는지.

MetaRPC는 두 가지 SDK 제품군을 제공합니다. 둘은 **동일한 소유자 API 키**, `*.mrpc.pro`로의 **동일한 gRPC-over-TLS 전송**, 동일한 [mrpc.pro](https://mrpc.pro/explorer/mt5-client) 포털, 동일한 demo 온보딩을 공유하지만 — 서로 다른 일을 합니다.

| 제품군 | 역할 | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDK** | **하나**의 트레이딩 계좌를 운영 — 연결, 읽기, 거래, 스트리밍 | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4 변형) |
| **Copier SDK** | 계좌 **사이**에서 거래를 복제 (master → follower) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5는 Terminal SDK입니다.** 한 계좌에서 일어나는 일을 다른 계좌로 *복제*하려면 **Copier** SDK를 사용하세요 — Python에서는 **[PyCopier](https://github.com/MetaRPC/PyCopier)**(`pycopier`)입니다.

---

## PyMT5와 PyCopier의 관계

|  | **PyMT5** (이 SDK) | **PyCopier** |
| --- | --- | --- |
| 범위 | 하나의 계좌 | master → follower **쌍** |
| 역할 | `quick_connect`, 호가, `buy_market_with_sltp`, stream | copier의 `start` · `list` · `pause` · `remove` |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| 사고 단위 | tick, 포지션, 주문 | 리스크 크기 조정, 일시정지/재개, 복제 로그 |
| 스타일 | **async** (`await`) | **async** (`await`) |

**한 문장으로:** PyMT5는 계좌에서 거래가 *생성되고 관찰되는* 곳이고; PyCopier는 그것을 follower에게 *배포하는* 방법입니다.

둘 다 `asyncio` 네이티브이므로 동일한 이벤트 루프에 들어맞습니다 — 같은 `async def main()`에서 PyMT5로 master를 구동하고 PyCopier로 copier를 열 수 있습니다.

---

## copier가 계좌를 연결하는 방법

copier는 **두 개의** 계좌 — `master`와 `slave` — 를 등록하며, 각각은 `pycopier.Account`로 기술됩니다:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| 필드 | 의미 |
| ----- | ------- |
| `type` | 계좌 경로 — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), 그리고 `*_MTAPI` / `*_MRPC` 변형. 배포 환경에서 해당 경로를 활성화해야 합니다. |
| `user` | 로그인 (int) |
| `password` | 계좌 비밀번호 |
| `server` | 브로커 서버 / 클러스터 |
| `id` | 연결된 터미널/세션 id — **`CT` / `TL`에만 필요**; MT5의 경우 비워 두면 copier가 자격 증명으로 연결합니다. 전달한다면 정확한 형식을 유지하세요. |

> PyCopier에는 (일부 형제 SDK와 달리) **GUID 브리지 헬퍼가 없습니다**. MT4/MT5의 경우 copier가 `user` / `password` / `server`로부터 master와 slave를 직접 연결합니다 — PyMT5 세션 핸들을 넘기지 **않습니다**.

---

## PyCopier 설치

PyCopier는 **소스 설치**(별도의 런타임 다운로드 없음)이며, Python **3.10+**가 필요합니다:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

그런 다음:

```python
from pycopier import CopierService, StartRequest, Account
```

### 소유자 키 (`user_key`)

copier는 `user_key`로 전달되는 **소유자 API 키**로 인증합니다(`apikey` gRPC 메타데이터 헤더로 전송):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key`는 선택 사항이며 기본값은 `user_key`입니다.
- copier는 **`TRIAL`을 허용하지 않습니다** — 실제 소유자 키(출력 가능한 ASCII, 공백 없음)가 필요합니다. TRIAL/빈 키로 `CopierService.start`를 호출하면 `ok=False` 응답이 아니라 `ValueError`가 발생합니다.

---

## 엔드투엔드: master에서 전략을 실행하고 follower로 복제

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # 소유자 키 — copier는 TRIAL을 허용하지 않음

async def main():
    # 1 · PyMT5로 MASTER 계좌 운영 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... 평소처럼 master에서 거래를 생성/관찰, 예:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · copier 시작: MASTER -> FOLLOWER (PyCopier, copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # 또는 "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # 10진수 STRING — lots 또는 배수
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier 시작 실패: {rep.error}")
    print(f"copier #{rep.copier_id} 실행 중")

    # 3 · 관리
    await svc.pause(rep.copier_id, True)    # 일시정지
    await svc.pause(rep.copier_id, False)   # 재개 (별도의 resume() 없음 — pause(id, False))
    # await svc.remove(rep.copier_id)       # 제거
    await svc.close()

asyncio.run(main())
```

### 플루언트 빌더로 같은 작업 (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # 또는 .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## copier의 핵심 작업

모든 메서드는 **async**이며 단순한 reply 객체를 반환합니다:

| 호출 | 반환 | 비고 |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | master → slave 복제 시작; 약 180초 타임아웃 |
| `await svc.list()` | `ListReply(ok, copiers, error)` | 각 `CopierSummary`는 `id`, master/slave의 `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason`를 가짐 |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True`는 일시정지, `paused=False`는 재개 |
| `await svc.remove(copier_id)` | `SimpleReply` | copier를 제거 |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` stream | 실시간 복제 이벤트 |
| `await svc.close()` | — | 클라이언트 채널을 닫음 |

### 리스크 크기 조정 (`risk_type`)

| `risk_type` | `risk_value`의 의미 |
| ----------- | ------------------ |
| `LotMultiplier` (기본값) | master의 lot에 이 배수를 곱함 |
| `FixedLot` | follower에서 항상 이만큼의 lot을 엶 |
| `FixedBalanceMultiplier` | 잔고 비율로 스케일링 (`fixed_master_balance`를 분모로 설정) |

(추가로 두 가지 크기 조정 정책이 존재하지만 여기서는 문서화하지 않습니다.)

---

## 주의 사항

- **`start` / `list` / `pause` / `remove`는 gRPC 오류를 `ok=False` 응답으로 바꿉니다**; *구성* 오류(잘못된/빈/TRIAL 키)는 대신 예외를 발생시킵니다 — 두 경우 모두 처리하세요.
- **클라이언트를 폐기해도 서버 측 copier는 중지되지 않습니다.** 실제로 제거하려면 `remove()`를 호출하세요; `close()`는 로컬 채널만 닫습니다.
- **결제 문제가 재개를 막을 수 있습니다** — `pause(id, False)`가 `ok=False`와 `pause_reason`을 반환할 수 있습니다.
- 이 wrapper는 서비스의 모든 REST 경로가 아니라 **핵심** 경로(`start` / `list` / `pause` / `remove` + trade-log stream)를 노출합니다.

---

### 함께 보기

- **[GitHub의 PyCopier](https://github.com/MetaRPC/PyCopier)** — 소스, 예제(`examples/list.py`, `examples/sizing_preview.py`), 레퍼런스.
- [시작하기](./GETTING_STARTED.md) · [첫 프로젝트](./Your_First_Project.md) — PyMT5(Terminal SDK) 쪽.
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — 소유자 키와 원시 proto.
