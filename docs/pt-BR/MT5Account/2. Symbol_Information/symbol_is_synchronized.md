# Verificar se o Símbolo está Sincronizado

> **Solicitação:** verifica se os dados do símbolo estão sincronizados com o servidor.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_is_synchronized(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolIsSynchronized` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Verifica se os dados de mercado de um símbolo estão atualmente sincronizados com o servidor do broker.
* **Por que você precisa.** Garantir que o símbolo tenha dados válidos e atualizados antes de consultar preços ou enviar ordens.
* **Quando usar.** Depois de selecionar um símbolo, antes de ler dados de tick, ou ao validar a disponibilidade de um símbolo.

---

## 🎯 Finalidade

Use-o para verificar a disponibilidade dos dados de um símbolo:

* Verificar o status de sincronização do símbolo antes de operar
* Validar os dados do símbolo após chamar `symbol_select()`
* Garantir que os dados de tick estejam atuais e válidos
* Diagnosticar dados de mercado ausentes ou desatualizados
* Implementar lógica de retentativa para a seleção de símbolos
* Verificar a conectividade do símbolo antes das operações

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_is_synchronized - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Assinatura do método

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Mensagem de solicitação:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                    | Descrição                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obrigatório)     | Nome do símbolo a verificar                             |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime UTC)             |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                   |

---

## ⬆️ Saída

| Campo          | Tipo   | Tipo Python | Descrição                                  |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True se os dados do símbolo estão sincronizados |

**Valor de retorno:** O método retorna um objeto `SymbolIsSynchronizedData` com o campo booleano `synchronized`.

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção integrada contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Acessar o valor:** O objeto retornado tem um campo `.synchronized` (não `.is_synchronized`).
* **Seleção do símbolo:** Se `synchronized` for `False`, chame `symbol_select(symbol, True)` para adicionar o símbolo ao Market Watch.
* **Atraso de sincronização:** Após selecionar um símbolo, a sincronização pode levar de 1 a 2 segundos.
* **Lógica de retentativa:** Implemente polling com intervalos ao aguardar a sincronização.
* **Dependência dos dados de tick:** Se não estiver sincronizado, `symbol_info_tick()` pode retornar valores zero ou desatualizados.
* **Não é um erro:** Retornar `False` é um estado normal, não uma condição de erro.

---

## 🔗 Exemplos de uso

### 1) Verificar se o símbolo está sincronizado

```python

# Verificar o status de sincronização
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("O símbolo está sincronizado")
else:
    print("O símbolo NÃO está sincronizado")
```

### 2) Garantir que o símbolo esteja sincronizado antes de obter o tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Obtém os dados do tick somente se o símbolo estiver sincronizado"""

    # Verificar a sincronização
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Símbolo {symbol} não sincronizado, selecionando...")

        # Selecionar o símbolo
        await account.symbol_select(symbol, True)

        # Aguardar um momento pela sincronização
        import asyncio
        await asyncio.sleep(1)

        # Verificar novamente
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Falha ao sincronizar {symbol}")

    # Agora é seguro obter o tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Uso
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Aguardar a sincronização com timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Aguarda o símbolo sincronizar, com timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Verificar o status atual
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} sincronizado")
            return True

        # Verificar o timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout aguardando a sincronização de {symbol}")
            return False

        # Aguardar antes da próxima verificação
        await asyncio.sleep(check_interval)

# Uso
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Pronto para operar")
else:
    print("Símbolo não disponível")
```

### 4) Verificar vários símbolos em lote

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Verifica o status de sincronização de vários símbolos"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Erro ao verificar {symbol}: {e}")
            results[symbol] = False

    # Exibir os resultados
    print(f"{'Símbolo':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Sincronizado" if is_synced else "Não sincronizado"
        print(f"{symbol:<10} {status:<15}")

    return results

# Uso
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Selecionar e aguardar a sincronização

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Seleciona o símbolo e aguarda a sincronização"""

    # Primeiro verificar se já está sincronizado
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} já sincronizado")
        return True

    # Selecionar o símbolo
    print(f"Selecionando {symbol}...")
    await account.symbol_select(symbol, True)

    # Retentar com backoff exponencial
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} sincronizado após {attempt + 1} tentativa(s)")
            return True

        print(f"Tentativa {attempt + 1}/{max_retries}: ainda aguardando...")

    print(f"Falha ao sincronizar {symbol} após {max_retries} tentativas")
    return False

# Uso
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Verificar a sincronização com o parâmetro de timeout

```python
from datetime import datetime, timedelta, timezone

# Definir o deadline para a chamada
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("O símbolo está sincronizado")
    else:
        print("O símbolo precisa de sincronização")
except Exception as e:
    print(f"Timeout ou erro: {e}")
```

### 7) Validar antes de uma operação de trading

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Verificação abrangente de que o símbolo está pronto para operar.
    Retorna True somente se o símbolo existir, estiver selecionado e sincronizado.
    """

    # Passo 1: Verificar se o símbolo existe
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"O símbolo {symbol} não existe")
        return False
    print(f"O símbolo existe")

    # Passo 2: Verificar se está selecionado
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Símbolo não selecionado, adicionando ao Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Passo 3: Verificar a sincronização
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Aguardando a sincronização...")

        # Aguardar até 5 segundos
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"O símbolo {symbol} não conseguiu sincronizar")
            return False

    print(f"O símbolo {symbol} está pronto para operar")
    return True

# Uso
if await validate_symbol_ready(account, "EURUSD"):
    # Seguro para enviar ordens
    print("Prosseguindo com o trade...")
else:
    print("Não é possível operar - símbolo não está pronto")
```

---

## 📚 Veja também

* [symbol_select](./symbol_select.md) - Selecionar/remover símbolo no Market Watch
* [symbol_exist](./symbol_exist.md) - Verificar se o símbolo existe
* [symbol_info_tick](./symbol_info_tick.md) - Obter os dados do tick atual (requer símbolo sincronizado)
* [symbol_info_integer](./symbol_info_integer.md) - Obter propriedades integer do símbolo
