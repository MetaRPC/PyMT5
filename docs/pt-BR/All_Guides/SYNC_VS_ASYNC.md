# Async no PyMT5 (e como ficar síncrono por conta própria)

> **O PyMT5 é async-only.** Todo método em `MT5Account`, `MT5Service` e `MT5Sugar` é uma corrotina que você `await` — não há variantes síncronas. Esta página explica *por quê* e mostra como envolver a API async em uma interface síncrona você mesmo, caso seu projeto precise de uma.

---

## Por que async?

O SDK conversa com o terminal via **gRPC**, e a carga de trabalho é quase inteiramente esperar pela rede. O `asyncio` se encaixa nesse formato:

- **O streaming é contínuo.** Ticks, eventos de trade e atualizações de lucro de posições chegam como um stream que nunca termina. Um async generator (`async for`) permite que uma única thread lide com esse stream e permaneça responsiva entre eventos — uma chamada bloqueante por atualização congelaria o programa.
- **Muitas chamadas se sobrepõem.** Cotações, ordens e leituras de conta em vários símbolos podem ser emitidas concorrentemente com `asyncio.gather` em vez de uma após a outra, de modo que seus round-trips se sobrepõem.
- **Sem thread-por-conexão.** Um único event loop multiplexa milhares de chamadas em andamento sem um pool de threads, que é o que você quer para um bot ou um serviço.
- **Casa com o transporte.** O `grpc.aio` (gRPC async) é a base sobre a qual o SDK é construído, então há um modelo de execução único e consistente de ponta a ponta.

Por isso o SDK se compromete com um único modelo — async — em vez de entregar duas APIs paralelas.

```python
summary = await service.get_account_summary()   # ✅ dê await nela
summary = service.get_account_summary()          # ❌ isto é um objeto corrotina, não dados
```

### Executando async a partir de um script comum

Você não precisa de um framework — envolva sua corrotina de entrada em `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Saldo: {summary.balance}, Patrimônio líquido: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

No Jupyter o loop já está em execução, então você dá `await` diretamente em uma célula.

---

## Construindo um wrapper síncrono por conta própria

Às vezes você *precisa* chamar a partir de código síncrono — uma base de código legada, um web framework síncrono, um script REPL simples ou uma biblioteca que tem de expor uma API bloqueante. Você pode envolver o PyMT5 você mesmo; o SDK não impede.

### ⚠️ Por que não apenas `asyncio.run()` por chamada

O `asyncio.run()` cria um **novo event loop** toda vez e o fecha em seguida. O canal gRPC do SDK está vinculado ao loop no qual foi criado, então você **não pode** conectar sob um `asyncio.run()` e depois reutilizar aquele `account` sob um `asyncio.run()` posterior — a segunda chamada roda em um loop diferente e o canal quebra.

Portanto, o `asyncio.run()` só serve para uma única corrotina **autocontida** que conecta, trabalha e desconecta tudo de uma vez:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # conecta + lê + desconecta, de uma só vez

balance = get_balance_once()
```

### ✅ O padrão reutilizável: um loop persistente em uma thread de fundo

Para conectar uma vez e depois fazer **muitas** chamadas síncronas, rode um único event loop em uma daemon thread e submeta corrotinas a ele com `run_coroutine_threadsafe`. Tudo — inclusive o connect — roda naquele único loop, então o canal permanece válido:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Comande a API async do PyMT5 a partir de código síncrono via um único loop de fundo."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Submete uma corrotina ao loop de fundo e bloqueia até obter seu resultado."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- uso: parece síncrono, o SDK continua async por baixo ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # conecta NO loop de fundo
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # chamada bloqueante
print(f"Saldo: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # outra chamada bloqueante
print(f"Aberta #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Cada `mt5.run(...)` bloqueia até a corrotina terminar e retorna seu valor (ou relança sua exceção), de modo que o resto do seu código pode ser puramente síncrono.

### Quando vale a pena — e quando não

- **Vale a pena:** um script pontual, código de ligação dentro de um app síncrono ou expor um pequeno auxiliar bloqueante a colegas que não usam `asyncio`.
- **Pule para streaming.** Streams são generators `async for`; forçá-los através de uma fachada síncrona significa bloquear o chamador a cada evento, o que anula o propósito. Consuma streams em código async.
- **Pule para concorrência sensível a desempenho.** A vantagem do async é sobrepor chamadas; um wrapper síncrono as serializa de novo. Se você precisa de vazão, escreva async.

---

## Resumo

- O SDK é **async-only** — dê `await` em tudo; não há métodos síncronos para chamar.
- Rode-o a partir de um script com **`asyncio.run(main())`**; dê `await` diretamente dentro de um app async ou no Jupyter.
- Precisa de uma interface bloqueante? Construa-a você mesmo: `asyncio.run()` para uma única chamada autocontida, ou um **wrapper com loop de fundo persistente** (`run_coroutine_threadsafe`) para conectar uma vez e fazer muitas chamadas síncronas.
- Mantenha **streaming e trabalho de alta concorrência em async** — é para isso que o modelo serve.

## Veja também

- [Getting Started](GETTING_STARTED.md) — instalação e primeira conexão.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — assinaturas, cancelamento, reconexão.
- [Your First Project](Your_First_Project.md) — um script executável completo.
