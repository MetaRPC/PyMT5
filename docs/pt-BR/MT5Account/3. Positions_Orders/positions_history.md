# Obter Posições Fechadas Históricas

> **Solicitação:** posições fechadas históricas dentro de um intervalo de tempo, com suporte a ordenação e paginação.

**Informações da API:**

* **API de baixo nível:** `MT5Account.positions_history(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.AccountHelper`
* **Definição proto:** `PositionsHistory` (definida em `mt5-term-api-account-helper.proto`)
* **Enums neste método:** 2 enums com 13 constantes no total (1 de entrada, 1 de saída)

### RPC

* **Serviço:** `mt5_term_api.AccountHelper`
* **Método:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Cliente de baixo nível (gerado):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Obtém posições fechadas históricas filtradas por intervalo de horário de abertura.
* **Por que você precisa.** Analisar o desempenho do trading e calcular estatísticas sobre posições fechadas.
* **Quando usar.** Use isto para posições fechadas. Use `order_history()` para o histórico de ordens/negócios.

---

## 🎯 Propósito

Use-o para recuperar posições fechadas históricas:

* Obter posições fechadas dentro de um intervalo de datas
* Analisar o desempenho das posições
* Calcular lucro/prejuízo por posição
* Revisar trades fechados
* Filtrar por horário de abertura
* Suporte a paginação para grandes conjuntos de dados

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Assinatura do método

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**Mensagem de solicitação:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Mensagem de resposta:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 Entrada

| Parâmetro       | Tipo                                        | Descrição                                            |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, obrigatório) | Modo de ordenação das posições          |
| `open_from`     | `datetime` (opcional)                       | Início do filtro de horário de abertura (UTC)        |
| `open_to`       | `datetime` (opcional)                       | Fim do filtro de horário de abertura (UTC)           |
| `page`          | `int` (opcional)                            | Número da página para paginação (padrão 0)           |
| `size`          | `int` (opcional)                            | Itens por página (padrão 0 = todos)                  |
| `deadline`      | `datetime` (opcional)                       | Deadline para a chamada gRPC (datetime em UTC)       |
| `cancellation_event` | `asyncio.Event` (opcional)             | Event para cancelar a operação                       |

**Uso:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obtém as posições abertas nos últimos 7 dias
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ Saída - `PositionsHistoryData`

| Campo               | Tipo                           | Tipo Python                  | Descrição                                |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Lista de registros de posições históricas |
| `total_count`       | `int32`                        | `int`                        | Total de posições correspondentes em todas as páginas |
| `next_page_token`   | `string`                       | `str`                        | Cursor para a próxima página (vazio se for a última) |

**Cada PositionHistoryInfo contém:**

| Campo              | Tipo               | Descrição                                            |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Índice no conjunto de resultados                     |
| `position_ticket`  | `uint64`           | Ticket ID da posição                                 |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Tipo da ordem (BUY, SELL, etc.)       |
| `open_time`        | `Timestamp`        | Horário de abertura da posição (horário do servidor) |
| `open_time_utc`    | `Timestamp`        | Horário de abertura da posição (UTC)                 |
| `close_time`       | `Timestamp`        | Horário de fechamento da posição (horário do servidor) |
| `close_time_utc`   | `Timestamp`        | Horário de fechamento da posição (UTC)               |
| `volume`           | `double`           | Volume da posição em lots                            |
| `open_price`       | `double`           | Preço de abertura                                    |
| `close_price`      | `double`           | Preço de fechamento                                  |
| `stop_loss`        | `double`           | Nível do stop loss                                   |
| `take_profit`      | `double`           | Nível do take profit                                 |
| `market_value`     | `double`           | Valor de mercado                                     |
| `commission`       | `double`           | Comissão cobrada                                     |
| `fee`              | `double`           | Taxas adicionais                                     |
| `profit`           | `double`           | Lucro/prejuízo da posição                            |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Comentário                                           |
| `symbol`           | `string`           | Nome do símbolo                                      |
| `magic`            | `int64`            | Magic number (identificador do EA)                   |

---

## 🧱 Enums relacionados (do proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Definido em `mt5-term-api-account-helper.proto`.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Ordenar por horário de abertura, ascendente |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Ordenar por horário de abertura, descendente |
| `AH_POSITION_TICKET_ASC` | 2 | Ordenar por ticket ID, ascendente |
| `AH_POSITION_TICKET_DESC` | 3 | Ordenar por ticket ID, descendente |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Definido em `mt5-term-api-account-helper.proto`. Usado em `PositionHistoryInfo` para indicar o tipo da ordem.

| Constant | Value | Descrição |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Ordem Market Buy |
| `AH_ORDER_TYPE_SELL` | 1 | Ordem Market Sell |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Ordem pendente Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Ordem pendente Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Ordem pendente Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Ordem pendente Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordem pendente Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordem pendente Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Fechar pela posição oposta |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtra as posições de compra
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Posição de compra: {pos.position_ticket}")
```

---

## 🧩 Notas e dicas

* **Filtro por horário de abertura:** `open_from` e `open_to` filtram as posições por quando foram abertas, não fechadas.
* **Paginação:** Use `page` e `size` para grandes conjuntos de dados. Defina `size=0` para obter todos os resultados.
* **Reconexão automática:** Proteção embutida contra erros transitórios de gRPC.
* **Conexão obrigatória:** Chame `connect_by_host_port()` ou `connect_by_server_name()` primeiro.
* **Segurança de threads:** Seguro para chamar concorrentemente a partir de múltiplas tasks asyncio.
* **Tratamento de UUID:** O UUID da instância do terminal é gerado automaticamente pelo servidor se não for fornecido. Para controle explícito (por exemplo, em cenários de streaming), passe `id_=uuid4()` ao construtor.

---

## 🔗 Exemplos de uso

### 1) Obter as posições fechadas dos últimos 30 dias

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
        # Últimos 30 dias
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Posições fechadas: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Calcular o lucro total das posições fechadas

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calcula o lucro total das posições fechadas"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Obtém todas
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Estatísticas das posições fechadas:")
    print(f"  Total de posições: {len(data.history_positions)}")
    print(f"  Lucro bruto: ${total_profit:+.2f}")
    print(f"  Comissão: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Lucro líquido: ${net_profit:+.2f}")

    return net_profit

# Uso:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analisar a win rate

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analisa o desempenho das posições fechadas"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nAnálise das posições:")
    print(f"  Total: {total}")
    print(f"  Ganhos: {wins} ({win_rate:.1f}%)")
    print(f"  Perdas: {losses}")
    print(f"  Ganho médio: ${avg_win:.2f}")
    print(f"  Perda média: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# Uso:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Obter as melhores e as piores posições

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Obtém as posições de melhor e pior desempenho"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Ordena por lucro
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nMelhores {limit} posições:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nPiores {limit} posições:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Uso:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Obter posições por símbolo

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Obtém as posições fechadas de um símbolo específico"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\nPosições fechadas de {symbol}: {len(symbol_positions)}")
    print(f"Lucro total: ${total_profit:+.2f}")

    return symbol_positions

# Uso:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Exportar para CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Exporta as posições fechadas para CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Símbolo', 'Hora de abertura', 'Hora de fechamento',
            'Volume', 'Preço de abertura', 'Preço de fechamento',
            'Lucro', 'Comissão', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Exportadas {len(data.history_positions)} posições para {filename}")

# Uso:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Padrões comuns

### Calcular o lucro diário

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calcula o lucro por dia a partir das posições fechadas"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### Obter posições com paginação

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Obtém todas as posições usando paginação"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 Veja também

* [order_history](./order_history.md) - Obtém as ordens e negócios históricos
* [opened_orders](./opened_orders.md) - Obtém as posições atualmente abertas
* [positions_total](./positions_total.md) - Obtém a contagem de posições abertas
