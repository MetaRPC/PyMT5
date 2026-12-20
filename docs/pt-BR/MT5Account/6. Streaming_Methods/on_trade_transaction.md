# Transmitir Eventos de Transação de Trade

> **Solicitação:** assinar eventos de transação de trade em tempo real (trilha de auditoria detalhada).

**Informações da API:**

* **API Python:** `MT5Account.on_trade_transaction(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.SubscriptionService`
* **Definição proto:** `OnTradeTransaction` (definido em `mt5-term-api-subscriptions.proto`)

### RPC

* **Serviço:** `mt5_term_api.SubscriptionService`
* **Método:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Cliente de baixo nível (gerado):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Assina eventos de transação de trade em tempo real.

        Yields:
            OnTradeTransactionData: Dados de transação de trade.
        """
```

**Mensagem de solicitação:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Só o essencial

* **O que é.** Stream em tempo real de eventos de transação de trade detalhados (o mais abrangente).
* **Por que você precisa.** Trilha de auditoria completa, logging detalhado de transações, verificação de trades.
* **Orientado a eventos.** Atualizações disparadas imediatamente a cada evento de transação.

---

## 🎯 Propósito

Use-o para:

* Construir logs de auditoria de trade completos
* Acompanhar o ciclo de vida detalhado das transações
* Monitorar mudanças de estado das ordens em detalhe
* Verificar a execução de trades
* Depurar operações de trading
* Implementar lógica baseada em transações
* Criar diários de trade detalhados

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar o streaming (opcional)   |

---

## ⬆️ Saída - Async Generator

Retorna um async generator que produz objetos `OnTradeTransactionData`.

**Campos de OnTradeTransactionData:**

| Campo                         | Tipo                      | Descrição                            |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Tipo de transação                    |
| `trade_transaction`           | `MqlTradeTransaction`     | Informações detalhadas da transação  |
| `trade_request`               | `MqlTradeRequest`         | Solicitação de trade original        |
| `trade_result`                | `MqlTradeResult`          | Resultado da execução do trade       |
| `account_info`                | `OnEventAccountInfo`      | Estado atual da conta                |
| `terminal_instance_guid_id`   | `str`                     | Identificador da instância do terminal |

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
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum de tipo de negócio (SUB_ENUM_DEAL_TYPE):**

| Nome                                      | Valor | Descrição                            |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Negócio de compra                    |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Negócio de venda                     |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Operação de saldo                    |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Operação de crédito                  |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Cobrança adicional                   |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Correção                             |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bônus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Comissão                             |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Comissão diária                      |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Comissão mensal                      |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Comissão diária de agente            |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Comissão mensal de agente            |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Taxa de juros                        |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Negócio de compra cancelado          |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Negócio de venda cancelado           |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum de entrada do negócio (SUB_ENUM_DEAL_ENTRY):**

| Nome                       | Valor | Descrição                            |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Entrada na posição                   |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Saída da posição                     |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Reversão da posição                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Fechar por posição oposta            |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum de motivo do negócio (SUB_ENUM_DEAL_REASON):**

| Nome                                  | Valor | Descrição                            |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Negócio colocado a partir do terminal desktop    |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Negócio colocado a partir do app mobile          |
| `SUB_DEAL_REASON_WEB`                 | 2     | Negócio colocado a partir do terminal web        |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Negócio colocado por Expert Advisor        |
| `SUB_DEAL_REASON_SL`                  | 4     | Negócio devido à ativação do Stop Loss     |
| `SUB_DEAL_REASON_TP`                  | 5     | Negócio devido à ativação do Take Profit   |
| `SUB_DEAL_REASON_SO`                  | 6     | Negócio devido a Stop Out                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Negócio devido a rollover                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Negócio devido à margem de variação         |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Negócio devido a split                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Negócio devido a ação corporativa         |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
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
| `SUB_POSITION_REASON_CLIENT`   | 0     | Posição a partir do terminal desktop |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Posição a partir do app mobile       |
| `SUB_POSITION_REASON_WEB`      | 3     | Posição a partir do terminal web     |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Posição a partir de Expert Advisor   |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Campos de MqlTradeTransaction (lista parcial):**

| Campo                      | Tipo     | Descrição                                |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Número do ticket do negócio              |
| `order_ticket`             | `uint64` | Número do ticket da ordem                |
| `symbol`                   | `string` | Símbolo de trading                       |
| `type`                     | `enum`   | Tipo de transação                        |
| `order_type`               | `enum`   | Tipo de ordem (market, limit, stop, etc.)|
| `order_state`              | `enum`   | Estado da ordem (started, placed, etc.)  |
| `deal_type`                | `enum`   | Tipo de negócio (buy, sell)              |
| `order_time_type`          | `enum`   | Tipo de tempo da ordem (GTC, DAY, etc.)  |
| `price`                    | `double` | Preço                                    |
| `price_stop_loss`          | `double` | Preço de stop loss                       |
| `price_take_profit`        | `double` | Preço de take profit                     |
| `volume`                   | `double` | Volume                                   |
| `position_ticket`          | `uint64` | Ticket da posição                        |

**Campos de MqlTradeRequest:**

| Campo         | Tipo     | Descrição                                |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Tipo de operação de trade                |
| `magic`       | `uint64` | ID do Expert Advisor                     |
| `order`       | `uint64` | Ticket da ordem                          |
| `symbol`      | `string` | Símbolo de trading                       |
| `volume`      | `double` | Volume solicitado                        |
| `price`       | `double` | Preço                                    |

**Campos de MqlTradeResult:**

| Campo                          | Tipo     | Descrição                                |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Código de retorno interno                |
| `trade_return_code`            | `uint32` | Código de retorno da operação            |
| `deal_ticket`                  | `uint64` | Ticket do negócio                        |
| `order_ticket`                 | `uint64` | Ticket da ordem                          |
| `deal_volume`                  | `double` | Volume do negócio                        |
| `deal_price`                   | `double` | Preço do negócio                         |
| `current_bid`                  | `double` | Preço Bid atual                          |
| `current_ask`                  | `double` | Preço Ask atual                          |
| `broker_comment_to_operation`  | `string` | Comentário do broker                     |
| `terminal_dispatch_request_id` | `uint32` | ID da solicitação do terminal            |
| `return_code_external`         | `int32`  | Código de retorno externo (do broker)    |

---


## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OnTradeTransaction - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Notas e dicas

* **Reconexão automática:** todos os métodos de streaming do `MT5Account` têm proteção embutida contra erros gRPC transitórios, com reconexão automática via `execute_stream_with_reconnect`.
* **Async generator:** o método retorna um async generator - use `async for` para consumir os dados.
* **O mais detalhado:** este é o stream de transações mais abrangente - inclui os dados completos de request/result.
* **Sem parâmetros:** assina automaticamente TODAS as transações de trade.
* **Orientado a eventos:** as atualizações chegam imediatamente quando as transações ocorrem (não periodicamente).
* **Ciclo de vida completo:** rastreia a colocação, modificação, execução e cancelamento de ordens.
* **Inclui falhas:** recebe eventos tanto para transações bem-sucedidas quanto falhas.
* **Uso intensivo de recursos:** é o stream mais detalhado - use `on_trade` se não precisar desse nível de detalhe.

---

## 🔗 Exemplos de uso

### 1) Monitor básico de transações

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[EVENTO DE TRANSAÇÃO]")
            print(f"   Tipo: {tx.type}")
            print(f"   Símbolo: {tx.symbol}")
            print(f"   Ordem: #{tx.order_ticket}")
            print(f"   Negócio: #{tx.deal_ticket}")
            print(f"   Posição: #{tx.position_ticket}")
            print(f"   Preço: {tx.price}")
            print(f"   Volume: {tx.volume}")
            print(f"   Estado da ordem: {tx.order_state}")

            # Mostra a solicitação, se disponível
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Solicitação:")
                print(f"     Símbolo: {req.symbol}")
                print(f"     Volume: {req.volume}")
                print(f"     Preço: {req.price}")

            # Mostra o resultado, se disponível
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Resultado:")
                print(f"     Código de retorno: {res.trade_return_code}")
                print(f"     Comentário: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nParando o monitor de transações...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Log de auditoria de transações completo

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Grava no log de auditoria
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Transação registrada: "
                      f"Ordem #{tx.order_ticket}, Negócio #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nParando o log de auditoria...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Rastreador do ciclo de vida da ordem

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Rastreia as mudanças de estado da ordem
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[CICLO DE VIDA] Ordem #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Estado: {state['state']}, "
                          f"Tipo: {state['type']}, "
                          f"Preço: {state['price']}")

    except KeyboardInterrupt:
        print("\nParando o rastreador de ciclo de vida...")
        print(f"\n{len(order_states)} ordens rastreadas")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitor de transações com falha

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Verifica transações com falha
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Not DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[TRANSAÇÃO COM FALHA #{failed_count}]")
                print(f"   Código de retorno: {res.trade_return_code}")
                print(f"   Comentário: {res.broker_comment_to_operation}")
                print(f"   Símbolo: {tx.symbol}")
                print(f"   Ordem: #{tx.order_ticket}")
                print(f"   Volume solicitado: {tx.volume}")
                print(f"   Preço: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Solicitação original:")
                    print(f"     Action: {req.action}")
                    print(f"     Símbolo: {req.symbol}")
                    print(f"     Volume: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nParando o monitor. Total de falhas: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Coletor de estatísticas de transações

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Verifica sucesso/falha
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Imprime as estatísticas
        print("\n" + "=" * 70)
        print("RELATÓRIO DE ESTATÍSTICAS DE TRANSAÇÕES")
        print("=" * 70)
        print(f"Total de transações: {stats['total_transactions']:>6,}")
        print(f"Bem-sucedidas:       {stats['successful']:>6,}")
        print(f"Com falha:           {stats['failed']:>6,}")

        print("\nPor Tipo:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Tipo {tx_type}: {count:>6,}")

        print("\nPor Estado:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Estado {state}: {count:>6,}")

        print("\nPor Símbolo:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Coleta estatísticas por 5 minutos
asyncio.run(collect_transaction_stats(300))
```

### 6) Diário de trade em tempo real

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Cria a entrada do diário
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Adiciona informações do resultado, se disponíveis
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Adiciona o saldo da conta
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Exibe a entrada
            print(f"\n{'=' * 70}")
            print(f"ENTRADA DO DIÁRIO #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Horário:    {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Símbolo:    {entry['symbol']}")
            print(f"Tipo:       {entry['type']}")
            print(f"Ordem:      #{entry['order_ticket']}")
            print(f"Negócio:    #{entry['deal_ticket']}")
            print(f"Posição:    #{entry['position_ticket']}")
            print(f"Preço:      {entry['price']}")
            print(f"Volume:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Estado:     {entry['order_state']}")

            if 'balance' in entry:
                print(f"Saldo:      ${entry['balance']:.2f}")
                print(f"Patrimônio: ${entry['equity']:.2f}")

            # Salva o diário periodicamente
            if len(journal_entries) % 10 == 0:
                print(f"\n[SALVO] {len(journal_entries)} entradas no diário")

    except KeyboardInterrupt:
        print(f"\n\nParando o diário. Total de entradas: {len(journal_entries)}")

        # Exporta o diário
        with open('trade_journal.txt', 'w') as f:
            f.write("DIÁRIO DE TRADE\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entrada #{i}\n")
                f.write(f"  Horário: {entry['timestamp']}\n")
                f.write(f"  Símbolo: {entry['symbol']}\n")
                f.write(f"  Ordem: #{entry['order_ticket']}\n")
                f.write(f"  Preço: {entry['price']}\n")
                f.write("\n")

        print(f"Diário exportado para trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Veja também

* [OnTrade](./on_trade.md) - Stream de eventos de trade mais simples (menos detalhado)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Envia ordens de trade
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Verifica a ordem antes de enviar
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Obtém as ordens históricas
