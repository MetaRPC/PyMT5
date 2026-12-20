# Transmitir Eventos de Trade

> **Solicitação:** assinar todos os eventos relacionados a trade: ordens, negócios, posições.

**Informações da API:**

* **API Python:** `MT5Account.on_trade(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.SubscriptionService`
* **Definição proto:** `OnTrade` (definido em `mt5-term-api-subscriptions.proto`)

### RPC

* **Serviço:** `mt5_term_api.SubscriptionService`
* **Método:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Cliente de baixo nível (gerado):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Assina todos os eventos relacionados a trade: ordens, negócios, posições.

        Yields:
            OnTradeData: Dados de evento de trade.
        """
```

**Mensagem de solicitação:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Só o essencial

* **O que é.** Stream em tempo real de toda a atividade de trading na conta.
* **Por que você precisa.** Monitorar trades, detectar mudanças de posição, acompanhar a execução de ordens.
* **Orientado a eventos.** Atualizações disparadas imediatamente quando ocorrem eventos de trading.

---

## 🎯 Propósito

Use-o para:

* Monitorar toda a atividade de trading em tempo real
* Detectar quando posições são abertas ou fechadas
* Acompanhar o ciclo de vida de ordens pendentes
* Construir sistemas de logging de eventos de trade
* Implementar notificações de trade
* Sincronizar o estado local com o MT5


---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar o streaming (opcional)   |

---

## ⬆️ Saída - Async Generator

Retorna um async generator que produz objetos `OnTradeData`.

**Campos de OnTradeData:**

| Campo                         | Tipo                      | Descrição                            |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Tipo de evento                       |
| `event_data`                  | `OnTradeEventData`        | Informações detalhadas do evento     |
| `account_info`                | `OnEventAccountInfo`      | Estado atual da conta                |
| `terminal_instance_guid_id`   | `str`                     | Identificador da instância do terminal |

**Campos de OnTradeEventData (todos são repeated/listas):**

| Campo                         | Tipo                              | Descrição                            |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Novas ordens pendentes criadas       |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Ordens pendentes removidas           |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Ordens com mudanças de estado        |
| `new_positions`               | `repeated OnTradePositionInfo`    | Novas posições abertas               |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Posições fechadas                    |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Posições modificadas                 |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Novas ordens no histórico            |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Ordens removidas do histórico        |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Ordens do histórico atualizadas    |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Novos negócios no histórico          |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Negócios removidos do histórico      |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Negócios atualizados no histórico   |

**Uso de estrutura e ENUMs:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Event group type
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum de tipo de grupo de evento (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Usado no campo `OnTradeData.type`:

| Nome           | Valor | Descrição                            |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Evento de lucro de ordem             |
| `OrderUpdate`  | 1     | Evento de atualização de ordem       |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enums usados em estruturas aninhadas:**

Os seguintes enums são usados pelos tipos de mensagem aninhados dentro de `OnTradeEventData`:

| Estrutura aninhada            | Usada nos campos                                  | Enums usados                                                                                                    |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum de tipo de posição (SUB_ENUM_POSITION_TYPE):**

| Nome                       | Valor | Descrição                            |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Posição de compra                    |
| `SUB_POSITION_TYPE_SELL`   | 1     | Posição de venda                     |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum de motivo da posição (SUB_ENUM_POSITION_REASON):**

| Nome                           | Valor | Descrição                            |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Posição aberta a partir do terminal desktop|
| `SUB_POSITION_REASON_MOBILE`   | 1     | Posição aberta a partir do app mobile|
| `SUB_POSITION_REASON_WEB`      | 2     | Posição aberta a partir do terminal web|
| `SUB_POSITION_REASON_EXPERT`   | 3     | Posição aberta por Expert Advisor    |
| `SUB_POSITION_REASON_SL`       | 4     | Posição fechada por Stop Loss        |
| `SUB_POSITION_REASON_TP`       | 5     | Posição fechada por Take Profit      |
| `SUB_POSITION_REASON_SO`       | 6     | Posição fechada por Stop Out         |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Enum de tipo de ordem (SUB_ENUM_ORDER_TYPE):**

| Nome                              | Valor | Descrição                            |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Ordem de compra a mercado            |
| `SUB_ORDER_TYPE_SELL`             | 1     | Ordem de venda a mercado             |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Ordem pendente buy limit             |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Ordem pendente sell limit            |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Ordem pendente buy stop              |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Ordem pendente sell stop             |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Ordem pendente buy stop limit        |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Ordem pendente sell stop limit       |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Fechar por posição oposta            |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum de estado da ordem (SUB_ENUM_ORDER_STATE):**

| Nome                              | Valor | Descrição                            |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Ordem verificada, mas ainda não aceita|
| `SUB_ORDER_STATE_PLACED`          | 1     | Ordem aceita                         |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Ordem cancelada pelo cliente         |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Ordem parcialmente executada         |
| `SUB_ORDER_STATE_FILLED`          | 4     | Ordem totalmente executada           |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Ordem rejeitada                      |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Ordem expirada                       |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Ordem sendo registrada               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Ordem sendo modificada               |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Ordem sendo excluída                 |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum de tipo de negócio (SUB_ENUM_DEAL_TYPE):**

| Nome                                  | Valor | Descrição                            |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Negócio de compra                    |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Negócio de venda                     |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Operação de saldo                    |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Operação de crédito                  |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Cobrança adicional                   |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Correção                             |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bônus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Comissão                             |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum de tipo de tempo da ordem (SUB_ENUM_ORDER_TYPE_TIME):**

| Nome                           | Valor | Descrição                            |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Válida até cancelar                  |
| `SUB_ORDER_TIME_DAY`           | 1     | Válida até o fim do dia de trading atual |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Válida até a data especificada       |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Válida até o dia especificado        |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum de tipo de preenchimento da ordem (SUB_ENUM_ORDER_TYPE_FILLING):**

| Nome                         | Valor | Descrição                            |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum de motivo da ordem (SUB_ENUM_ORDER_REASON):**

| Nome                         | Valor | Descrição                            |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Ordem colocada a partir do terminal desktop|
| `SUB_ORDER_REASON_MOBILE`    | 2     | Ordem colocada a partir do app mobile|
| `SUB_ORDER_REASON_WEB`       | 3     | Ordem colocada a partir do terminal web|
| `SUB_ORDER_REASON_EXPERT`    | 4     | Ordem colocada por Expert Advisor    |
| `SUB_ORDER_REASON_SL`        | 5     | Ordem disparada por Stop Loss        |
| `SUB_ORDER_REASON_TP`        | 6     | Ordem disparada por Take Profit      |
| `SUB_ORDER_REASON_SO`        | 7     | Ordem disparada por Stop Out         |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum de tipo de entrada do negócio (SUB_ENUM_DEAL_ENTRY):**

| Nome                       | Valor | Descrição                            |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Entrada no mercado                   |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Saída do mercado                     |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Reversão                             |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Fechar por posição oposta            |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum de motivo do negócio (SUB_ENUM_DEAL_REASON):**

| Nome                                 | Valor | Descrição                            |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Negócio a partir do terminal desktop |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Negócio a partir do app mobile       |
| `SUB_DEAL_REASON_WEB`                | 2     | Negócio a partir do terminal web     |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Negócio por Expert Advisor           |
| `SUB_DEAL_REASON_SL`                 | 4     | Negócio por Stop Loss                |
| `SUB_DEAL_REASON_TP`                 | 5     | Negócio por Take Profit              |
| `SUB_DEAL_REASON_SO`                 | 6     | Negócio por Stop Out                 |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Negócio por rollover                 |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Negócio por margem de variação       |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Negócio por split                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Negócio por ação corporativa         |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OnTrade - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Notas e dicas

* **Reconexão automática:** todos os métodos de streaming do `MT5Account` têm proteção embutida contra erros gRPC transitórios, com reconexão automática via `execute_stream_with_reconnect`.
* **Async generator:** o método retorna um async generator - use `async for` para consumir os dados.
* **Sem parâmetros:** este stream assina automaticamente TODOS os eventos de trade.
* **Abrangente:** rastreia ordens, posições e negócios (tanto ativos quanto históricos).
* **Orientado a eventos:** as atualizações chegam imediatamente quando os eventos ocorrem (não periodicamente).
* **Múltiplas listas:** cada atualização pode conter vários tipos de evento simultaneamente.
* **Gerenciamento de recursos:** sempre cancele os streams quando terminar para liberar recursos.

---

## 🔗 Exemplos de uso

### 1) Monitorar todos os eventos de trade

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Novas posições
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NOVA POSIÇÃO] #{pos.index}")

            # Posições fechadas
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[POSIÇÃO FECHADA] #{pos.index}")

            # Posições atualizadas
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[POSIÇÃO ATUALIZADA] #{pos.index}")

            # Novas ordens pendentes
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NOVA ORDEM] #{order.index}")

            # Ordens pendentes removidas
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[ORDEM REMOVIDA] #{order.index}")

            # Informações da conta
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[CONTA] Saldo: ${acc.balance:.2f}, "
                      f"Patrimônio: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Parando o monitor de trades...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Logger de eventos de trade

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # Registra novas posições
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            # Registra posições fechadas
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            # Registra posições atualizadas
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            # Registra novas ordens pendentes
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            # Registra mudanças de estado de ordem
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            # Registra novos negócios
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Total de eventos registrados: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nParando o logger. Total de eventos: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Rastreador de abertura/fechamento de posições

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Rastreia novas posições
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[ABERTA] Posição #{pos.index}")
                print(f"   Ativas: {len(active_positions)}, "
                      f"Total abertas: {total_opened}")

            # Rastreia posições fechadas
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[FECHADA] Posição #{pos.index}")
                print(f"   Ativas: {len(active_positions)}, "
                      f"Total fechadas: {total_closed}")

            # Mostra o estado atual
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Estado atual:")
                print(f"   Posições ativas: {len(active_positions)}")
                print(f"   Total abertas: {total_opened}")
                print(f"   Total fechadas: {total_closed}")
                print(f"   Taxa de acerto: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nParando o rastreador...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Notificações de trade em tempo real

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Notifica sobre novas posições
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICAÇÃO] {count} nova(s) posição(ões) aberta(s)")

                if trade_data.account_info:
                    print(f"   Saldo atual: ${trade_data.account_info.balance:.2f}")
                    print(f"   Patrimônio atual: ${trade_data.account_info.equity:.2f}")

            # Notifica sobre posições fechadas
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICAÇÃO] {count} posição(ões) fechada(s)")

                if trade_data.account_info:
                    print(f"   Saldo atual: ${trade_data.account_info.balance:.2f}")
                    print(f"   Lucro total: ${trade_data.account_info.profit:.2f}")

            # Notifica sobre ordens pendentes
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICAÇÃO] {count} ordem(ns) pendente(s) criada(s)")

            # Notifica sobre execução de ordens
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICAÇÃO] {count} ordem(ns) pendente(s) executada(s)/cancelada(s)")

    except KeyboardInterrupt:
        print("\nParando as notificações...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Coletor de estatísticas de trade

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # Imprime as estatísticas finais
        print("\n" + "=" * 60)
        print("RELATÓRIO DE ESTATÍSTICAS DE TRADE")
        print("=" * 60)
        print(f"Posições abertas:     {stats['positions_opened']:>6,}")
        print(f"Posições fechadas:    {stats['positions_closed']:>6,}")
        print(f"Posições modificadas: {stats['positions_modified']:>6,}")
        print(f"Ordens criadas:       {stats['orders_created']:>6,}")
        print(f"Ordens removidas:     {stats['orders_removed']:>6,}")
        print(f"Negócios executados:  {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Coleta estatísticas por 5 minutos
asyncio.run(collect_trade_statistics(300))
```

### 6) Sincronizador de trades em tempo real

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """Sincroniza o estado local com a conta MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Sincroniza posições
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Posição adicionada #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Posição removida #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Atualiza os dados da posição
                    print(f"[SYNC] Posição atualizada #{pos.index}")

            # Sincroniza ordens
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Ordem adicionada #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Ordem removida #{order.index}")

            # Mostra o estado atual
            print(f"\n[STATE] Estado local: {len(self.positions)} posições, "
                  f"{len(self.orders)} ordens\n")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nParando o sincronizador...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Veja também

* [OnTradeTransaction](./on_trade_transaction.md) - Eventos de transação mais detalhados
* [OnPositionProfit](./on_position_profit.md) - Transmite atualizações de lucro das posições
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obtém um snapshot das posições atuais
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Obtém as ordens históricas
