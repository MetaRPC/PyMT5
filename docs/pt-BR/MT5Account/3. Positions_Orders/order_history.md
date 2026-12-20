# Obter Ordens Históricas

> **Solicitação:** dados históricos de ordens dentro de um intervalo de tempo especificado, com suporte a paginação.

**Informações da API:**

* **API de baixo nível:** `MT5Account.order_history(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.AccountHelper`
* **Definição proto:** `OrderHistory` (definida em `mt5-term-api-account-helper.proto`)
* **Enums neste método:** 8 enums com 66 constantes no total (1 de entrada, 7 de saída)

### RPC

* **Serviço:** `mt5_term_api.AccountHelper`
* **Método:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Cliente de baixo nível (gerado):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Obtém ordens e negócios históricos dentro de um intervalo de tempo, com ordenação e paginação.
* **Por que você precisa.** Analisar o histórico de trading, calcular estatísticas e auditar ordens.
* **Quando usar.** Use isto para o histórico de ordens. Use `positions_history()` para posições fechadas.

---

## 🎯 Propósito

Use-o para recuperar dados históricos de trading:

* Obter ordens e negócios passados dentro de um intervalo de datas
* Analisar o desempenho do trading
* Calcular estatísticas de lucro/prejuízo
* Auditar a atividade de trading
* Exportar o histórico de trading
* Suporte a paginação para grandes conjuntos de dados

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Assinatura do método

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Mensagem de solicitação:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Mensagem de resposta:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Entrada

| Parâmetro       | Tipo                                 | Descrição                                            |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (obrigatório)             | Horário inicial da consulta de histórico (horário do servidor) |
| `to_dt`         | `datetime` (obrigatório)             | Horário final da consulta de histórico (horário do servidor)   |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Modo de ordenação (por tempo ou ticket ID)     |
| `page_number`   | `int` (opcional)                     | Número da página para paginação (padrão 0)           |
| `items_per_page`| `int` (opcional)                     | Itens por página (padrão 0 = todos)                  |
| `deadline`      | `datetime` (opcional)                | Deadline para a chamada gRPC (datetime em UTC)       |
| `cancellation_event` | `asyncio.Event` (opcional)      | Event para cancelar a operação                       |

**Uso:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obtém o histórico dos últimos 7 dias
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Saída - `OrdersHistoryData`

| Campo           | Tipo                    | Tipo Python           | Descrição                                |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Número total de registros (todas as páginas) |
| `pageNumber`    | `int32`                 | `int`                 | Número da página atual                   |
| `itemsPerPage`  | `int32`                 | `int`                 | Itens por página                         |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Lista de registros históricos de ordens/negócios |
| `next_page_token` | `string`              | `str`                 | Cursor para a próxima página (vazio se for a última) |

**Cada HistoryData contém:**

| Campo           | Tipo               | Descrição                                            |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Índice no conjunto de resultados                     |
| `history_order` | `OrderHistoryData` | Detalhes da ordem (se aplicável)                     |
| `history_deal`  | `DealHistoryData`  | Detalhes do negócio (se aplicável)                   |

**Campos de OrderHistoryData:**

- `ticket` (uint64) - Número do ticket da ordem
- `setup_time` (Timestamp) - Horário de colocação da ordem
- `done_time` (Timestamp) - Horário de execução da ordem
- `state` (BMT5_ENUM_ORDER_STATE) - Estado da ordem
- `price_current` (double) - Preço atual
- `price_open` (double) - Preço de abertura da ordem
- `stop_limit` (double) - Preço do stop limit
- `stop_loss` (double) - Nível do stop loss
- `take_profit` (double) - Nível do take profit
- `volume_current` (double) - Volume atual
- `volume_initial` (double) - Volume inicial
- `magic_number` (int64) - ID do Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - Tipo da ordem
- `time_expiration` (Timestamp) - Horário de expiração da ordem
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Tipo de preenchimento
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Tempo de vida da ordem
- `position_id` (uint64) - Ticket da posição
- `symbol` (string) - Nome do símbolo
- `external_id` (string) - ID externo
- `comment` (string) - Comentário da ordem
- `account_login` (int64) - Login da conta
- `setup_time_utc` (Timestamp) - Horário de colocação da ordem (UTC)
- `done_time_utc` (Timestamp) - Horário de execução da ordem (UTC)
- `time_expiration_utc` (Timestamp) - Horário de expiração da ordem (UTC)

**Campos de DealHistoryData:**

- `ticket` (uint64) - Número do ticket do negócio
- `profit` (double) - Lucro do negócio
- `commission` (double) - Comissão
- `fee` (double) - Taxa adicional
- `price` (double) - Preço do negócio
- `stop_loss` (double) - Nível do stop loss no momento do negócio
- `take_profit` (double) - Nível do take profit no momento do negócio
- `swap` (double) - Swap
- `volume` (double) - Volume do negócio
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Tipo de entrada
- `time` (Timestamp) - Horário do negócio
- `type` (BMT5_ENUM_DEAL_TYPE) - Tipo do negócio
- `reason` (BMT5_ENUM_DEAL_REASON) - Motivo do negócio
- `position_id` (uint64) - ID da posição
- `comment` (string) - Comentário do negócio
- `symbol` (string) - Nome do símbolo
- `external_id` (string) - ID externo
- `account_login` (int64) - Login da conta
- `time_utc` (Timestamp) - Horário do negócio (UTC)
- `order` (uint64) - Ticket da ordem que gerou o negócio
- `magic` (int64) - Magic number do Expert Advisor

---

## 🧱 Enums relacionados (do proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Definido em `mt5-term-api-account-helper.proto`.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Ordenar por horário de abertura, ascendente |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Ordenar por horário de abertura, descendente |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Ordenar por horário de fechamento, ascendente |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Ordenar por horário de fechamento, descendente |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Ordenar por ticket ID, ascendente |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Ordenar por ticket ID, descendente |

**Uso:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Definido em `mt5-term-api-account-helper.proto`. Usado em `OrderHistoryData` para indicar o estado da ordem.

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Ordem em modificação (alterando seus parâmetros) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Ordem em exclusão (sendo removida do sistema de trading) |

**Uso:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o estado da ordem no histórico
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"A ordem {item.history_order.ticket} foi preenchida")
```

### `BMT5_ENUM_ORDER_TYPE`

Definido em `mt5-term-api-account-helper.proto`. Usado em `OrderHistoryData` para indicar o tipo da ordem.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordem Market Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordem Market Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordem pendente Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordem pendente Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordem pendente Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordem pendente Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordem pendente Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordem pendente Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Fechar pela posição oposta |

**Uso:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtra as ordens de compra
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Ordem de compra: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Definido em `mt5-term-api-account-helper.proto`. Usado em `OrderHistoryData` para indicar o tipo de preenchimento da ordem.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Uso:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o tipo de preenchimento
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Ordem FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Definido em `mt5-term-api-account-helper.proto`. Usado em `OrderHistoryData` para indicar o tempo de vida da ordem.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Uso:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o tipo de tempo
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Ordem GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Definido em `mt5-term-api-account-helper.proto`. Usado em `DealHistoryData` para indicar o tipo de entrada do negócio.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Entrada (in) |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Saída (out) |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Reversão |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Fechamento por oposta (close by) |

**Uso:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o tipo de entrada do negócio
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Negócio de entrada: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Definido em `mt5-term-api-account-helper.proto`. Usado em `DealHistoryData` para indicar o tipo do negócio.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Saldo |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Crédito |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Cobrança adicional |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Correção |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bônus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Comissão adicional |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Comissão diária |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Comissão mensal |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Comissão diária de agente |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Comissão mensal de agente |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Taxa de juros |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Negócio de compra cancelado |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Negócio de venda cancelado |
| `BMT5_DEAL_DIVIDEND` | 15 | Dividendo |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Dividendo franqueado |
| `BMT5_DEAL_TAX` | 17 | Imposto |

**Uso:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtra os negócios de compra/venda
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Negócio de compra: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Operação de saldo: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Definido em `mt5-term-api-account-helper.proto`. Usado em `DealHistoryData` para indicar o motivo do negócio.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Negócio colocado manualmente |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Negócio colocado pelo celular |
| `BMT5_DEAL_REASON_WEB` | 2 | Negócio colocado pela web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Negócio colocado por expert |
| `BMT5_DEAL_REASON_SL` | 4 | Negócio colocado devido ao Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Negócio colocado devido ao Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Negócio colocado devido ao Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Negócio devido a rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Negócio devido a variation margin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Negócio devido a split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Negócio devido a corporate action |

**Uso:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Verifica o motivo do negócio
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Negócio por Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Negócio de EA: {item.history_deal.ticket}")
```

---

## 🧩 Notas e dicas

* **Horário do servidor:** Os parâmetros `from_dt` e `to_dt` usam o horário do servidor, não UTC.
* **Paginação:** Use `page_number` e `items_per_page` para grandes conjuntos de dados. Defina `items_per_page=0` para obter todos os resultados.
* **Contagem total:** O campo `arrayTotal` mostra o total de registros em todas as páginas.
* **Reconexão automática:** Proteção embutida contra erros transitórios de gRPC.
* **Conexão obrigatória:** Chame `connect_by_host_port()` ou `connect_by_server_name()` primeiro.
* **Segurança de threads:** Seguro para chamar concorrentemente a partir de múltiplas tasks asyncio.
* **Tratamento de UUID:** O UUID da instância do terminal é gerado automaticamente pelo servidor se não for fornecido.
  Para controle explícito (por exemplo, em cenários de streaming), passe `id_=uuid4()` ao construtor.

---

## 🔗 Exemplos de uso

### 1) Obter o histórico dos últimos 7 dias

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
        # Últimos 7 dias
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Total de registros: {data.arrayTotal}")
        print(f"Retornados: {len(data.history_data)} registros")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Negócio #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Obter o histórico com paginação

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Obtém todos os registros do histórico usando paginação"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Página {page + 1}: {len(data.history_data)} registros")

        all_records.extend(data.history_data)

        # Verifica se obtivemos todos os registros
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Total de registros recuperados: {len(all_records)}")
    return all_records

# Uso:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Calcular o lucro total do período

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calcula o lucro total de um período de tempo"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Obtém todos
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Lucro total ({from_dt.date()} a {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Uso:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Obter o histórico de trading de hoje

```python
async def get_today_history(account: MT5Account):
    """Obtém todos os trades de hoje"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nAtividade de trading de hoje:")
    print(f"Total de registros: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Uso:
await get_today_history(account)
```

### 5) Exportar o histórico para CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Exporta o histórico de ordens para um arquivo CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Hora', 'Símbolo', 'Tipo', 'Volume',
            'Preço', 'Lucro', 'Comissão', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Exportados {data.arrayTotal} registros para {filename}")

# Uso:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Obter trades vencedores vs. perdedores

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analisa trades vencedores vs. perdedores"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nEstatísticas de trading:")
    print(f"  Total de trades: {total_trades}")
    print(f"  Ganhos: {wins} ({win_rate:.1f}%)")
    print(f"  Perdas: {losses}")
    print(f"  Lucro dos ganhos: ${total_win_profit:.2f}")
    print(f"  Prejuízo das perdas: ${total_loss_profit:.2f}")
    print(f"  Lucro líquido: ${result['net_profit']:+.2f}")

    return result

# Uso:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Padrões comuns

### Obter o histórico de um símbolo específico

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filtra o histórico por símbolo"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Calcular o lucro diário

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calcula o lucro por dia"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Veja também

* [positions_history](./positions_history.md) - Obtém as posições fechadas históricas
* [opened_orders](./opened_orders.md) - Obtém as ordens atualmente abertas
* [positions_total](./positions_total.md) - Obtém a contagem de posições abertas
