# MT5Service - Visão geral da API de nível intermediário

---

## ⚠️ Entendimento crítico

**O MT5Service é um middleware arquitetural** - ele fica entre o MT5Account (protobuf gRPC) e o MT5Sugar (lógica de negócio).

### Arquitetura de três camadas:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  ALTO                                        │
│ Lógica de negócio, padrões prontos, operações de uma linha │
└────────────────────┬─────────────────────────────────────┘
                     │  usa métodos do Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  INTERMEDIÁRIO     ← você está aqui        │
│ Desempacota protobuf em dataclasses                      │
│ (alguns métodos agregam valor, outros são pass-through)  │
└────────────────────┬─────────────────────────────────────┘
                     │  chama métodos do Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  BAIXO                                     │
│ Chamadas gRPC diretas, retorna objetos Data protobuf     │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     Terminal MT5
```

### Checagem de realidade sobre o valor

**Nem todos os métodos do MT5Service agregam o mesmo valor:**

- ✅ **Valor ALTO/MUITO ALTO** - Desempacotamento complexo de protobuf + conversão em dataclass

- ⚪ **Valor MÉDIO/BAIXO** - Extração simples de campo protobuf

- ⚪ **Valor NENHUM** - Pass-through direto (`return await account.method()` ou `yield data`)

**Insight principal:** O MT5Service existe primariamente para as **necessidades arquiteturais do MT5Sugar**. Para uso direto, avalie o valor real de processamento de cada método.

---

## Navegação rápida - Visões gerais das seções

### [1. Account Information](./1.%20Account_Information.md)

**4 métodos** - Saldo/patrimônio líquido/margem/alavancagem da conta

- ✅ 1 de valor ALTO: `get_account_summary()` - agrega 5 chamadas RPC + conversão de datetime

- ⚪ 3 de valor NENHUM: Wrappers pass-through simples para consistência arquitetural

### [2. Symbol Information](./2.%20Symbol_Information.md)

**13 métodos** - Propriedades de símbolos, cotações, condições de trading

- ✅ 9 métodos têm valor - O MT5Account retorna Data protobuf que precisa ser desempacotado (de MUITO ALTO a BAIXO)
- ⚪ 4 métodos de valor NENHUM - Pass-through direto para consistência arquitetural

### [3. Positions & Orders](./3.%20Positions_Orders.md)

**5 métodos** - Posições abertas, ordens pendentes, histórico

- ✅ 1 de valor MÉDIO: `get_opened_tickets()` - converte repeated protobuf → listas Python

- ⚪ 1 de valor BAIXO: Desempacotamento simples

- ⚪ 3 de valor NENHUM: Pass-through direto

### [4. Market Depth](./4.%20Market_Depth.md)

**3 métodos** - Cotações de nível II, livro de ordens (DOM)

- ✅ 1 de valor ALTO: `get_market_depth()` - converte repeated protobuf → List[BookInfo]

- ⚪ 2 de valor MÉDIO: Desempacotamento simples de bool

### [5. Trading Operations](./5.%20Trading_Operations.md)

**6 métodos** - Execução de ordens, cálculos de margem

- ✅ 1 de valor MUITO ALTO: `check_order()` - extrai estrutura protobuf profundamente aninhada

- ✅ 2 de valor ALTO: `place_order()`, `modify_order()` - achatam 10 campos → dataclass

- ⚪ 3 de valor BAIXO: Extração simples de um único campo

### [6. Streaming Methods](./6.%20Streaming_Methods.md)

**5 geradores assíncronos** - Ticks, trades e lucros em tempo real

- ✅ 1 de valor ALTO: `stream_ticks()` - conversão de datetime + criação de dataclass

- ⚪ 4 de valor NENHUM: Pass-through direto (`yield data`)

---

## Todos os 36 métodos - Agrupados por valor

### ✅ Métodos que vale a pena usar diretamente

**Valor MUITO ALTO** (1 método):

- `check_order()` - Extrai `mql_trade_check_result` profundamente aninhado → OrderCheckResult

**Valor ALTO** (7 métodos):

- `get_account_summary()` - Agrega 5 chamadas RPC + conversão de datetime
- `get_symbol_params_many()` - Agrega 17 campos + desempacota lista protobuf
- `get_symbol_tick()` - Unix timestamp → datetime + desempacota 8 campos
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Achata 10 campos protobuf → dataclass OrderResult
- `modify_order()` - Achata 10 campos protobuf → dataclass OrderResult
- `get_market_depth()` - Converte repeated protobuf → dataclass List[BookInfo]
- `stream_ticks()` - Converte protobuf Timestamp → datetime + dataclass SymbolTick

**Valor MÉDIO** (3 métodos):

- `get_symbol_margin_rate()` - Desempacota protobuf + cria dataclass
- `get_opened_tickets()` - Converte repeated protobuf → listas Python
- `subscribe_market_depth()` - Desempacota `data.opened_successfully` do protobuf
- `unsubscribe_market_depth()` - Desempacota `data.closed_successfully` do protobuf

### ⚪ Métodos com valor mínimo/nenhum

**Valor BAIXO** (8 métodos) - Extração simples de um único campo:

- `get_symbols_total()` - Desempacota `data.total`
- `get_symbol_double()` - Desempacota `data.value`
- `get_symbol_integer()` - Desempacota `data.value`
- `get_symbol_string()` - Desempacota `data.value`
- `get_positions_total()` - Desempacota `data.total_positions`
- `close_order()` - Desempacota `data.returned_code`
- `calculate_margin()` - Desempacota `data.margin`
- `calculate_profit()` - Desempacota `data.profit`

**Valor NENHUM** (18 métodos) - Pass-through direto:

- `get_account_double()` - Apenas chama `account.account_info_double()`
- `get_account_integer()` - Apenas chama `account.account_info_integer()`
- `get_account_string()` - Apenas chama `account.account_info_string()`
- `symbol_exist()` - Apenas chama `account.symbol_exist()`
- `get_symbol_name()` - Apenas chama `account.symbol_name()`
- `symbol_select()` - Apenas chama `account.symbol_select()`
- `is_symbol_synchronized()` - Apenas chama `account.symbol_is_synchronized()`
- `get_opened_orders()` - Apenas chama `account.opened_orders()`
- `get_order_history()` - Apenas chama `account.order_history()`
- `get_positions_history()` - Apenas chama `account.positions_history()`
- `stream_trade_updates()` - Apenas `yield data`
- `stream_position_profits()` - Apenas `yield data`
- `stream_opened_tickets()` - Apenas `yield data`
- `stream_transactions()` - Apenas `yield data`

---

## Quando usar MT5Service vs MT5Account

### Use o MT5Service quando:

- ✅ O método agrega valor significativo (ALTO/MUITO ALTO da lista acima)
- ✅ Você precisa de uma API mais limpa que o protobuf (conversão de datetime, dataclasses)
- ✅ Está trabalhando com MT5Sugar (requisito arquitetural)

### Use o MT5Account diretamente quando:

- O método tem valor NENHUM/BAIXO (pass-through direto ou desempacotamento simples)
- Você precisa de controle total sobre as estruturas protobuf
- O desempenho é crítico (evite a camada extra)
- O método não está disponível no MT5Service

**Acesse o MT5Account a partir do MT5Service:**

```python
account = service.get_account()
# Agora chame os métodos de baixo nível diretamente
```

---

## Padrão de uso

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Cliente gRPC de baixo nível
from pymt5.mt5_service import MT5Service  # Wrapper de nível intermediário
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Crie o MT5Account (cliente gRPC de baixo nível)
    account = MT5Account(
        user=12345678,  # número de login MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # padrão "mt5.mrpc.pro:443"
        id_=uuid4()  # UUID opcional para a instância do terminal
    )

    # 2. Conecte-se ao servidor MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # nome do servidor/cluster do broker MT5
        base_chart_symbol="EURUSD",  # símbolo para inicialização do gráfico
        timeout_seconds=120
    )

    # 3. Envolva no MT5Service (nível intermediário)
    service = MT5Service(account)

    # 4. Use métodos de valor ALTO
    summary = await service.get_account_summary()
    print(f"Saldo: ${summary.balance:.2f}, Patrimônio líquido: ${summary.equity:.2f}")

    # 5. Para métodos de valor NENHUM, considere chamar o Account diretamente
    # Em vez de: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Chamada direta: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Feche a conexão ao terminar
    await account.disconnect()

asyncio.run(main())
```

---

## Índice completo de métodos

### 1. Account Information (4 métodos)

**Visão geral:** [Account_Information.md](./1.%20Account_Information.md)

| Método | Valor | O que faz |
|--------|-------|--------------|
| `get_account_summary()` | ✅ ALTO | Agrega 5 chamadas RPC + conversão de datetime |
| `get_account_double()` | ⚪ NENHUM | Pass-through: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ NENHUM | Pass-through: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ NENHUM | Pass-through: `return await account.account_info_string()` |

---

### 2. Symbol Information (13 métodos)

**Visão geral:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Método | Valor | O que faz |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ MUITO ALTO | Agrega 17 campos + desempacota lista protobuf |
| `get_symbol_tick()` | ✅ ALTO | Unix timestamp → datetime + desempacota 8 campos |
| `get_symbol_session_quote()` | ✅ ALTO | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ ALTO | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ MÉDIO | Desempacota protobuf + cria dataclass |
| `get_symbols_total()` | ⚪ BAIXO | Desempacota `data.total` do protobuf |
| `get_symbol_double()` | ⚪ BAIXO | Desempacota `data.value` do protobuf |
| `get_symbol_integer()` | ⚪ BAIXO | Desempacota `data.value` do protobuf |
| `get_symbol_string()` | ⚪ BAIXO | Desempacota `data.value` do protobuf |
| `symbol_exist()` | ⚪ NENHUM | Pass-through: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ NENHUM | Pass-through: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ NENHUM | Pass-through: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ NENHUM | Pass-through: `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders (5 métodos)

**Visão geral:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Método | Valor | O que faz |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MÉDIO | Converte repeated protobuf → listas Python |
| `get_positions_total()` | ⚪ BAIXO | Desempacota `data.total_positions` do protobuf |
| `get_opened_orders()` | ⚪ NENHUM | Pass-through: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ NENHUM | Pass-through: `return await account.order_history()` |
| `get_positions_history()` | ⚪ NENHUM | Pass-through: `return await account.positions_history()` |

---

### 4. Market Depth (3 métodos)

**Visão geral:** [Market_Depth.md](./4.%20Market_Depth.md)

| Método | Valor | O que faz |
|--------|-------|--------------|
| `get_market_depth()` | ✅ ALTO | Converte repeated protobuf → dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ MÉDIO | Desempacota `data.opened_successfully` do protobuf |
| `unsubscribe_market_depth()` | ⚪ MÉDIO | Desempacota `data.closed_successfully` do protobuf |

---

### 5. Trading Operations (6 métodos)

**Visão geral:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Método | Valor | O que faz |
|--------|-------|--------------|
| `check_order()` | ✅ MUITO ALTO | Extrai `mql_trade_check_result` profundamente aninhado → OrderCheckResult (8 campos) |
| `place_order()` | ✅ ALTO | Achata 10 campos protobuf → dataclass OrderResult |
| `modify_order()` | ✅ ALTO | Achata 10 campos protobuf → dataclass OrderResult |
| `close_order()` | ⚪ BAIXO | Desempacota `data.returned_code` do protobuf → int |
| `calculate_margin()` | ⚪ BAIXO | Desempacota `data.margin` do protobuf → float |
| `calculate_profit()` | ⚪ BAIXO | Desempacota `data.profit` do protobuf → float |

---

### 6. Streaming Methods (5 geradores assíncronos)

**Visão geral:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Método | Valor | O que faz |
|--------|-------|--------------|
| `stream_ticks()` | ✅ ALTO | Converte protobuf Timestamp → datetime + cria dataclass SymbolTick (8 campos) |
| `stream_trade_updates()` | ⚪ NENHUM | Pass-through: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ NENHUM | Pass-through: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ NENHUM | Pass-through: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ NENHUM | Pass-through: `async for data in account.on_trade_transaction(): yield data` |

---

## Boas práticas

### 1. Use métodos de valor ALTO

```python
# BOM - use métodos que agregam valor real
summary = await service.get_account_summary()  # Agrega 5 chamadas RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Agrega 17 campos
result = await service.check_order(request)  # Extrai protobuf profundamente aninhado

# CONSIDERE - para métodos de valor NENHUM, chame o Account diretamente
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Em vez de: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Valide as operações de trading

```python
# SEMPRE use check_order() antes de place_order() - ele tem valor MUITO ALTO!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Sucesso! Ordem: {result.order}")
```

### 3. Trate os erros

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Erro: {e}")
```

### 4. Use eventos de cancelamento para streams

```python
import asyncio

cancel_event = asyncio.Event()

# Use o stream_ticks() de valor ALTO
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time já é datetime!
    if should_stop:
        cancel_event.set()
```

---


**Escolha com sabedoria com base no valor real de processamento, não apenas no nível da API!**
