# Obter Ordens e Posições Atualmente Abertas

> **Solicitação:** snapshot completo de todas as ordens e posições atualmente abertas, com detalhes completos.

**Informações da API:**

* **API de baixo nível:** `MT5Account.opened_orders(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.AccountHelper`
* **Definição proto:** `OpenedOrders` (definida em `mt5-term-api-account-helper.proto`)

### RPC

* **Serviço:** `mt5_term_api.AccountHelper`
* **Método:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Cliente de baixo nível (gerado):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Obtém detalhes abrangentes de todas as ordens pendentes e posições abertas.
* **Por que você precisa.** Visão completa do estado atual do trading com os detalhes completos das ordens/posições.
* **Quando usar.** Use isto para os detalhes completos. Use `positions_total()` para apenas as contagens e `opened_orders_tickets()` para apenas os ticket IDs.

---

## 🎯 Propósito

Use-o para obter informações detalhadas sobre as ordens e posições atuais:

* Obter todas as ordens pendentes (Buy Limit, Sell Stop, etc.)
* Obter todas as posições abertas (Buy/Sell com P/L)
* Monitorar o estado atual do trading
* Implementar lógica de gestão de posições
* Exibir as ordens/posições atuais na UI
* Calcular a exposição total

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Assinatura do método

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Mensagem de solicitação:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Mensagem de resposta:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                              | Descrição                                               |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Modo de ordenação das ordens (por tempo ou ticket ID) |
| `deadline`    | `datetime` (opcional)             | Deadline para a chamada gRPC (datetime em UTC)         |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                    |

**Opções de deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Com modo de ordenação e deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Ordenação padrão (por horário de abertura, ascendente)
data = await account.opened_orders()
```

---

## ⬆️ Saída - `OpenedOrdersData`

| Campo             | Tipo                        | Tipo Python               | Descrição                                |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Lista de ordens pendentes                |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Lista de posições abertas                |

**Valor de retorno:** O método retorna o objeto `OpenedOrdersData` com ambas as listas acessíveis como atributos.

### `OpenedOrderInfo` (item de `opened_orders`) — ordem pendente

| Campo                  | Tipo                          | Descrição                                              |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Índice (base zero) na lista de resultados              |
| `ticket`               | `uint64`                      | Ticket da ordem (id único)                             |
| `price_current`        | `double`                      | Preço de mercado atual                                 |
| `price_open`           | `double`                      | Preço solicitado/de abertura da ordem                  |
| `stop_limit`           | `double`                      | Preço de disparo do stop-limit                         |
| `stop_loss`            | `double`                      | Preço do Stop Loss                                     |
| `take_profit`          | `double`                      | Preço do Take Profit                                   |
| `volume_current`       | `double`                      | Volume restante (não preenchido) em lots               |
| `volume_initial`       | `double`                      | Volume inicial em lots                                 |
| `magic_number`         | `int64`                       | Magic number do Expert Advisor                         |
| `reason`               | `int32`                       | Código do motivo de criação da ordem                   |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Tipo da ordem (buy/sell/limit/stop/…)                  |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Estado da ordem (colocada/preenchida/…)                |
| `time_expiration`      | `Timestamp`                   | Horário de expiração (horário do servidor)             |
| `time_setup`           | `Timestamp`                   | Horário de colocação (horário do servidor)             |
| `time_done`            | `Timestamp`                   | Horário de execução/cancelamento (horário do servidor) |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Política de preenchimento                              |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Política de expiração                                  |
| `position_id`          | `int64`                       | Id da posição à qual esta ordem pertence               |
| `position_by_id`       | `int64`                       | Id da posição oposta (para close-by)                   |
| `symbol`               | `string`                      | Símbolo de trading                                     |
| `external_id`          | `string`                      | Id externo do lado do broker                           |
| `comment`              | `string`                      | Comentário da ordem                                    |
| `account_login`        | `int64`                       | Login da conta (proprietária)                          |
| `time_expiration_utc`  | `Timestamp`                   | Horário de expiração (UTC)                             |
| `time_setup_utc`       | `Timestamp`                   | Horário de colocação (UTC)                             |
| `time_done_utc`        | `Timestamp`                   | Horário de execução/cancelamento (UTC)                 |

### `PositionInfo` (item de `position_infos`) — posição aberta

| Campo                   | Tipo                        | Descrição                                   |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Índice (base zero) na lista de resultados   |
| `ticket`                | `uint64`                    | Ticket da posição (id único)                |
| `open_time`             | `Timestamp`                 | Horário de abertura da posição (horário do servidor) |
| `volume`                | `double`                    | Volume da posição em lots                   |
| `price_open`            | `double`                    | Preço de abertura                           |
| `stop_loss`             | `double`                    | Preço do Stop Loss                          |
| `take_profit`           | `double`                    | Preço do Take Profit                        |
| `price_current`         | `double`                    | Preço de mercado atual                      |
| `swap`                  | `double`                    | Swap acumulado                              |
| `profit`                | `double`                    | Lucro/prejuízo flutuante atual              |
| `last_update_time`      | `Timestamp`                 | Horário da última atualização (horário do servidor) |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Tipo da posição (buy/sell)                  |
| `magic_number`          | `int64`                     | Magic number do Expert Advisor              |
| `identifier`            | `int64`                     | Identificador da posição                    |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Motivo pelo qual a posição foi aberta       |
| `symbol`                | `string`                    | Símbolo de trading                          |
| `comment`               | `string`                    | Comentário da posição                       |
| `external_id`           | `string`                    | Id externo do lado do broker                |
| `position_commission`   | `double`                    | Comissão da posição                         |
| `account_login`         | `int64`                     | Login da conta (proprietária)               |
| `open_time_utc`         | `Timestamp`                 | Horário de abertura da posição (UTC)        |
| `last_update_time_utc`  | `Timestamp`                 | Horário da última atualização (UTC)         |

---

## 🧱 Enums relacionados (do proto)

> **Nota:** No código Python, você pode usar o enum do módulo account_helper_pb2. Este método usa **7 enums** com **40 constantes no total**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Definido em `mt5-term-api-account-helper.proto`.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Ordenar por horário de abertura (mais antigos primeiro) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Ordenar por horário de abertura (mais recentes primeiro) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Ordenar por ticket ID (ascendente) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Ordenar por ticket ID (descendente) |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (para o campo `OpenedOrderInfo.type`)

Definido em `mt5-term-api-account-helper.proto`.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordem Market Buy (posição long) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordem Market Sell (posição short) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordem pendente Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordem pendente Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordem pendente Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordem pendente Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordem Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordem Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ordem para fechar pela posição oposta |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o tipo da ordem
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Ordem Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (para o campo `OpenedOrderInfo.state`)

Definido em `mt5-term-api-account-helper.proto`.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Ordem verificada, mas ainda não aceita pelo broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Ordem aceita |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Ordem cancelada pelo cliente |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Ordem parcialmente executada |
| `BMT5_ORDER_STATE_FILLED` | 4 | Ordem totalmente executada |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Ordem rejeitada |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Ordem expirada |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Ordem em registro (sendo colocada no sistema de trading) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Ordem em modificação (alterando parâmetros) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Ordem em exclusão (sendo removida do sistema de trading) |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o estado da ordem
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"A ordem {order.ticket} está ativa")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (para o campo `OpenedOrderInfo.type_filling`)

Definido em `mt5-term-api-account-helper.proto`.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - preenche completamente ou cancela |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - preenche o volume disponível |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Modo de execução Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - coloca a ordem no book |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o tipo de preenchimento
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"A ordem {order.ticket} usa Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (para o campo `OpenedOrderInfo.type_time`)

Definido em `mt5-term-api-account-helper.proto`.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (até o fim do dia) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified (até um horário especificado) |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (até o fim do dia especificado) |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o tipo de tempo
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"A ordem {order.ticket} é GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (para o campo `PositionInfo.type`)

Definido em `mt5-term-api-account-helper.proto`.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Posição Buy (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Posição Sell (short) |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o tipo da posição
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Posição long: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (para o campo `PositionInfo.reason`)

Definido em `mt5-term-api-account-helper.proto`.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Posição aberta manualmente pelo cliente |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Posição aberta via aplicativo móvel |
| `BMT5_POSITION_REASON_WEB` | 2 | Posição aberta via plataforma web |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Posição aberta por Expert Advisor |
| `ORDER_REASON_SL` | 4 | Posição fechada por Stop Loss |
| `ORDER_REASON_TP` | 5 | Posição fechada por Take Profit |
| `ORDER_REASON_SO` | 6 | Posição fechada por Stop Out |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o motivo da posição
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Posição {pos.ticket} aberta por EA")
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Duas listas separadas:** As ordens e as posições são retornadas em listas separadas - verifique ambas.
* **Conexão obrigatória:** Você deve chamar `connect_by_host_port()` ou `connect_by_server_name()` antes de usar este método.
* **Detalhes completos:** Este método retorna as informações completas de ordens/posições - use `opened_orders_tickets()` para um payload mais leve.
* **Segurança de threads:** Todos os métodos async são seguros para chamar concorrentemente a partir de múltiplas tasks asyncio.
* **Tratamento de UUID:** O UUID da instância do terminal é gerado automaticamente pelo servidor se não for fornecido. Para controle explícito (por exemplo, em cenários de streaming), passe `id_=uuid4()` ao construtor.

---

## 🔗 Exemplos de uso

### 1) Obter todas as ordens e posições abertas

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Ordens pendentes: {len(data.opened_orders)}")
        print(f"Posições abertas: {len(data.position_infos)}")

        # Mostra as posições
        for pos in data.position_infos:
            print(f"Posição #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Mostra as ordens
        for order in data.opened_orders:
            print(f"Ordem #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Contar ordens e posições separadamente

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Obtém um resumo das ordens e posições abertas"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Ordens pendentes: {summary['orders_count']}")
    print(f"[OK] Posições abertas: {summary['positions_count']}")
    print(f"[OK] Total: {summary['total_count']}")

    return summary

# Uso:
summary = await get_opened_summary(account)
```

### 3) Calcular o P/L flutuante total

```python
async def get_total_profit(account: MT5Account) -> float:
    """Calcula o lucro/prejuízo flutuante total de todas as posições"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"P/L flutuante total: ${total_profit:+.2f}")
    return total_profit

# Uso:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Conta no prejuízo: ${profit:.2f}")
```

### 4) Encontrar posições por símbolo

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Obtém todas as posições abertas de um símbolo específico"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Encontrada(s) {len(positions)} posição(ões) para {symbol}")
    return positions

# Uso:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Exibir posições com detalhes

```python
async def display_positions(account: MT5Account):
    """Exibe todas as posições com saída formatada"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Nenhuma posição aberta")
        return

    print(f"\n{'='*80}")
    print(f"POSIÇÕES ABERTAS ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Símbolo':<10} {'Volume':<8} {'Preço':<10} {'Atual':<10} {'Lucro':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Uso:
await display_positions(account)
```

### 6) Monitorar novas ordens/posições

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Monitora mudanças nas ordens/posições"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Coleta todos os tickets atuais
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Detecta novos itens
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Novo {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] {item_type} fechado: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Uso:
# await monitor_opened(account, interval=5.0)
```

### 7) Obter posições ordenadas por lucro

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Obtém as posições com o pior desempenho"""
    data = await account.opened_orders()

    # Ordena por lucro (piores primeiro)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nPiores {limit} posições:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Uso:
worst = await get_worst_positions(account, limit=5)
```

### 8) Verificar se o símbolo tem posição aberta

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Verifica se o símbolo tem posição aberta"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Posição encontrada para {symbol}")
    else:
        print(f"[INFO] Nenhuma posição para {symbol}")

    return has_pos

# Uso:
if not await has_position_for_symbol(account, "EURUSD"):
    print("É possível abrir nova posição em EURUSD")
```

---

## Padrões comuns

### Busca rápida de posição

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Encontra uma posição específica pelo ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Calcular a exposição por símbolo

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Calcula o volume total por símbolo"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Veja também

* [positions_total](./positions_total.md) - Obtém apenas a contagem (mais rápido)
* [opened_orders_tickets](./opened_orders_tickets.md) - Obtém apenas os ticket IDs
* [positions_history](./positions_history.md) - Obtém as posições fechadas históricas
* [order_history](./order_history.md) - Obtém as ordens históricas
