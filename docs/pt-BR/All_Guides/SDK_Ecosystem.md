# A família de SDKs MetaRPC

> Onde o PyMT5 se encaixa — e como ele se combina com o **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) para espelhar uma estratégia entre contas.

O MetaRPC oferece duas famílias de SDKs. Elas compartilham a **mesma chave de API de proprietário**, o **mesmo transporte gRPC-sobre-TLS** para `*.mrpc.pro`, o mesmo portal [mrpc.pro](https://mrpc.pro/explorer/mt5-client) e o mesmo onboarding de demo — mas fazem trabalhos diferentes.

| Família | Trabalho | Endpoint | SDKs |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | operam **uma** conta de trading — conectar, ler, operar, transmitir | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ variantes MT4) |
| **Copier SDKs** | espelham operações **entre** contas (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**O PyMT5 é um Terminal SDK.** Quando você quer *replicar* o que acontece em uma conta para outras, recorra ao SDK **Copier** — em Python, esse é o **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Como o PyMT5 e o PyCopier se relacionam

|  | **PyMT5** (este SDK) | **PyCopier** |
| --- | --- | --- |
| Escopo | uma conta | um **par** master → follower |
| Faz | `quick_connect`, cotações, `buy_market_with_sltp`, streams | `start` · `list` · `pause` · `remove` de um copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Pensa em | ticks, posições, ordens | dimensionamento por risco, pause/resume, logs de cópia |
| Estilo | **async** (`await`) | **async** (`await`) |

**Em uma frase:** o PyMT5 é onde as operações são *produzidas e observadas* em uma conta; o PyCopier é como elas são *distribuídas* para os followers.

Ambos são nativos de `asyncio`, então se encaixam no mesmo event loop — você pode conduzir o master com o PyMT5 e abrir um copier com o PyCopier a partir do mesmo `async def main()`.

---

## Como o copier conecta as contas

Um copier registra **duas** contas — um `master` e um `slave` — cada uma descrita por um `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Campo | Significado |
| ----- | ------- |
| `type` | rota da conta — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), além das variantes `*_MTAPI` / `*_MRPC`. A implantação deve habilitar a rota. |
| `user` | login (int) |
| `password` | senha da conta |
| `server` | servidor / cluster do broker |
| `id` | id do terminal/sessão conectado — **obrigatório apenas para `CT` / `TL`**; para MT5, deixe vazio e o copier conecta pelas credenciais. Preserve seu formato exato caso você passe um. |

> **Não há** nenhum método auxiliar de ponte por GUID no PyCopier (ao contrário de alguns SDKs irmãos). Para MT4/MT5, o copier conecta o master e o slave por conta própria a partir de `user` / `password` / `server` — você **não** entrega a ele um handle de sessão do PyMT5.

---

## Instalar o PyCopier

O PyCopier é uma **instalação a partir do código-fonte** (sem download de runtime separado), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Então:

```python
from pycopier import CopierService, StartRequest, Account
```

### A chave de proprietário (`user_key`)

O copier se autentica com sua **chave de API de proprietário**, passada como `user_key` (enviada como o cabeçalho de metadados gRPC `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` é opcional e tem como padrão `user_key`.
- **`TRIAL` não é aceito** pelo copier — ele precisa de uma chave de proprietário real (ASCII imprimível, sem espaços em branco). `CopierService.start` com uma chave TRIAL/vazia levanta um `ValueError`, não uma resposta com `ok=False`.

---

## De ponta a ponta: executar uma estratégia no master, replicar para um follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # chave de proprietário — TRIAL NÃO é aceito pelo copier

async def main():
    # 1 · Opera a conta MASTER com o PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... produz/observa operações no master normalmente, por exemplo:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Inicia um copier: MASTER -> FOLLOWER (PyCopier, em copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # ou "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # STRING decimal — lots ou multiplicador
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"falha ao iniciar o copier: {rep.error}")
    print(f"copier #{rep.copier_id} em execução")

    # 3 · Gerencia-o
    await svc.pause(rep.copier_id, True)    # pausa
    await svc.pause(rep.copier_id, False)   # retoma (não há um resume() separado — pause(id, False))
    # await svc.remove(rep.copier_id)       # desmonta
    await svc.close()

asyncio.run(main())
```

### A mesma coisa com o builder fluente (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # ou .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## As operações centrais do copier

Todos os métodos são **async** e retornam objetos de resposta simples:

| Chamada | Retorna | Notas |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | inicia a cópia master → slave; timeout de ~180 s |
| `await svc.list()` | `ListReply(ok, copiers, error)` | cada `CopierSummary` tem `id`, `type`/`user`/`server` do master/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` pausa, `paused=False` retoma |
| `await svc.remove(copier_id)` | `SimpleReply` | remove o copier |
| `async for log in svc.stream_trade_logs(copier_id)` | stream `TradeLog` | eventos de cópia ao vivo |
| `await svc.close()` | — | fecha o canal do cliente |

### Dimensionamento por risco (`risk_type`)

| `risk_type` | o que `risk_value` significa |
| ----------- | ------------------ |
| `LotMultiplier` (padrão) | multiplica o lote do master por este fator |
| `FixedLot` | sempre abre esta quantidade de lots no follower |
| `FixedBalanceMultiplier` | escala pela razão de saldo (defina `fixed_master_balance` como o denominador) |

(Existem mais duas políticas de dimensionamento, mas elas não estão documentadas aqui.)

---

## Pegadinhas

- **`start` / `list` / `pause` / `remove` transformam erros de gRPC em respostas com `ok=False`**; erros de *configuração* (chave inválida/vazia/TRIAL) levantam exceções — trate ambos.
- **Descartar o cliente não para um copier do lado do servidor.** Chame `remove()` para realmente desmontar um; `close()` apenas fecha seu canal local.
- **Cobrança pode bloquear um resume** — um `pause(id, False)` pode voltar com `ok=False` e um `pause_reason`.
- O wrapper expõe as rotas **centrais** (`start` / `list` / `pause` / `remove` + stream de logs de operações), não todas as rotas REST que o serviço possui.

---

### Veja também

- **[PyCopier no GitHub](https://github.com/MetaRPC/PyCopier)** — código-fonte, exemplos (`examples/list.py`, `examples/sizing_preview.py`) e referência.
- [Getting Started](./GETTING_STARTED.md) · [Your First Project](./Your_First_Project.md) — o lado do PyMT5 (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — sua chave de proprietário e os protos puros.
