# Obter Tick Atual do Símbolo

> **Solicitação:** recupera os dados do tick atual de um símbolo (bid, ask, last, volume, time).

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_info_tick(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolInfoTick` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera o snapshot do tick mais recente de um símbolo com preços bid/ask, volume e timestamps.
* **Por que você precisa.** Obter dados de preço em tempo real para cotações, cálculo de spread e verificações de atualidade antes de operar.
* **Quando usar.** Use para consultas de um único tick. Para atualizações contínuas, use o método de streaming `on_symbol_tick()`.

---

## 🎯 Finalidade

Use-o para obter dados de mercado atuais:

* Exibir preços bid/ask ao vivo na interface
* Calcular o spread atual
* Verificar a atualidade da cotação (idade do tick)
* Obter o preço e os volumes do último negócio
* Validar os dados de mercado antes de enviar uma ordem
* Monitorar os timestamps dos ticks para avaliar latência

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_info_tick - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Assinatura do método

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Mensagem de solicitação:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Entrada

| Parâmetro   | Tipo                    | Descrição            |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (obrigatório)     | Nome do símbolo      |
| `deadline`    | `datetime` (opcional)             | Deadline para a chamada gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação |

---

## ⬆️ Saída

| Campo         | Tipo     | Tipo Python | Descrição                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Hora do tick, timestamp Unix no fuso horário do servidor do broker (segundos)           |
| `time_utc`    | `int64`  | `int`       | `time` expresso em UTC (mesmo instante)    |
| `bid`         | `double` | `float`     | Melhor preço bid atual                           |
| `ask`         | `double` | `float`     | Melhor preço ask atual                           |
| `last`        | `double` | `float`     | Preço do último negócio (se aplicável)           |
| `volume`      | `uint64` | `int`       | Volume de ticks (número de ticks)                |
| `time_msc`    | `int64`  | `int`       | Hora do tick no fuso horário do servidor do broker (milissegundos)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` expresso em UTC (mesmo instante)|
| `flags`       | `uint32` | `int`       | Bitmask de flags do tick (flags de tick do MT5)              |
| `volume_real` | `double` | `float`     | Volume real (se fornecido pelo broker)              |

**Valor de retorno:** O método retorna um objeto `MrpcMqlTick` com todos os campos de dados do tick.

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção integrada contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Sincronização do símbolo:** O símbolo precisa estar selecionado e sincronizado para fornecer dados válidos. Se bid/ask estiverem zerados, chame `symbol_select()` e `symbol_is_synchronized()` primeiro.
* **Campos de tempo:** `time` (segundos) e `time_msc` (milissegundos) são timestamps Unix no fuso horário do servidor do broker. Use `time_utc` / `time_msc_utc` para os mesmos instantes em UTC.
* **Cálculo do spread:** Spread = `ask - bid`. Preço médio = `(ask + bid) / 2`.
* **Campos de volume:** `volume` é a contagem de ticks (uint64), `volume_real` é o volume realmente negociado (double).
* **Campo de flags:** Bitmask que indica propriedades do tick (mudança de bid, mudança de ask, mudança de last, mudança de volume).
* **Verificação de atualidade:** Compare `time` com o timestamp atual para detectar dados desatualizados.
* **Valores zero:** Se os dados do tick vierem zerados, o símbolo pode não estar sincronizado ou selecionado.

---

## 🔗 Exemplos de uso

### 1) Obter bid/ask atual e o spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obter o tick atual
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Símbolo: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Médio: {(tick.bid + tick.ask) / 2}")
```

### 2) Verificar a atualidade do tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Obter o tick e verificar a idade
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Idade do tick: {age_seconds} segundos")

    if age_seconds > 5:
        print("Aviso: os dados do tick podem estar desatualizados!")
    else:
        print("Os dados do tick estão atualizados")
else:
    print("Nenhuma hora de tick disponível")
```

### 3) Garantir que o símbolo esteja sincronizado antes de obter o tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Verificar se o símbolo está sincronizado
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Símbolo {symbol} não sincronizado, selecionando...")

    # Selecionar o símbolo
    await account.symbol_select(symbol, True)

    # Aguardar a sincronização
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Sincronizado: {sync_status.is_synchronized}")

# Agora obter o tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Exibir informações de volume

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obter o tick com dados de volume
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Informações de volume:")
print(f"  Volume de ticks (contagem): {tick.volume}")
print(f"  Volume real: {tick.volume_real}")
print(f"  Preço do último negócio: {tick.last}")
```

### 5) Converter timestamps para um formato legível

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Obter o tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Converter os timestamps
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Hora do tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Hora do tick (ms): {time_msc_dt.isoformat()}")
    print(f"Precisão em milissegundos: {tick.time_msc_utc % 1000}ms")
```

### 6) Obter o tick com timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Criar event de cancelamento
cancel_event = asyncio.Event()

# Definir o deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick recuperado: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout ou erro: {e}")
```

### 7) Validar os dados do tick antes de operar

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Valida que os dados do tick estão atualizados e válidos para operar"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Verificar se bid/ask são diferentes de zero
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Preços inválidos: bid={tick.bid}, ask={tick.ask}")
            return False

        # Verificar se o spread é razoável (não zero, não muito largo)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread inválido: {spread}")
            return False

        # Verificar a atualidade do tick (com menos de 10 segundos)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick antigo demais: {age} segundos")
                return False

        print(f"Validação do tick aprovada")
        return True

    except Exception as e:
        print(f"Erro de validação: {e}")
        return False

# Uso
if await validate_tick(account, "EURUSD"):
    print("Pronto para enviar a ordem")
else:
    print("Validação do tick falhou, não é possível operar")
```

---

## 📚 Veja também

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Verificar o status de sincronização do símbolo
* [symbol_select](./symbol_select.md) - Selecionar/remover símbolo no Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Assinar atualizações de tick em tempo real
* [symbol_info_double](./symbol_info_double.md) - Obter propriedades double do símbolo
