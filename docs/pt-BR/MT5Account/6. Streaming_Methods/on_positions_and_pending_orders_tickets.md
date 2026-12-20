# Transmitir Tickets de Posições e Ordens Pendentes

> **Solicitação:** assinar atualizações periódicas dos IDs de ticket de posições e ordens pendentes.

**Informações da API:**

* **API Python:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.SubscriptionService`
* **Definição proto:** `OnPositionsAndPendingOrdersTickets` (definido em `mt5-term-api-subscriptions.proto`)

### RPC

* **Serviço:** `mt5_term_api.SubscriptionService`
* **Método:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Cliente de baixo nível (gerado):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Só o essencial

* **O que é.** Stream periódico de IDs de ticket para posições abertas e ordens pendentes.
* **Por que você precisa.** Monitoramento leve de posições/ordens, detectar mudanças sem os dados completos.
* **Atualizações periódicas.** Snapshot enviado nos intervalos especificados (por exemplo, a cada 1000ms).

---

## 🎯 Propósito

Use-o para:

* Monitorar mudanças na contagem de posições e ordens
* Detectar quando novas posições são abertas (novos tickets aparecem)
* Detectar quando posições são fechadas (tickets desaparecem)
* Alternativa leve ao `on_trade` quando você só precisa dos IDs de ticket
* Acompanhar o ciclo de vida dos tickets sem buscar os dados completos da posição
* Construir sistemas eficientes de detecção de mudanças


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Assina atualizações dos IDs de ticket de posições e ordens pendentes.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Snapshot dos tickets.
        """
```

**Mensagem de solicitação:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Intervalo de polling em milissegundos         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar o streaming (opcional)   |

---

## ⬆️ Saída - Async Generator

Retorna um async generator que produz objetos `OnPositionsAndPendingOrdersTicketsData`.

**Campos de OnPositionsAndPendingOrdersTicketsData:**

| Campo                         | Tipo                          | Descrição                            |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Lista de IDs de ticket de posições abertas |
| `pending_order_tickets`       | `repeated uint64`             | Lista de IDs de ticket de ordens pendentes |
| `server_time`                 | `google.protobuf.Timestamp`   | Timestamp do servidor                |
| `terminal_instance_guid_id`   | `str`                         | Identificador da instância do terminal |


---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OnPositionsAndPendingOrdersTickets - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Notas e dicas

* **Reconexão automática:** todos os métodos de streaming do `MT5Account` têm proteção embutida contra erros gRPC transitórios, com reconexão automática via `execute_stream_with_reconnect`.
* **Async generator:** o método retorna um async generator - use `async for` para consumir os dados.
* **Snapshots periódicos:** cada atualização é um snapshot completo (não mudanças incrementais).
* **Leve:** retorna apenas os IDs de ticket - use isto quando você não precisa dos dados completos de posição/ordem.
* **Detecção de mudanças:** compare as listas de tickets entre atualizações para detectar posições novas/fechadas.
* **Intervalo de polling:** escolha o intervalo de acordo com suas necessidades - mais curto = atualizações mais frequentes.
* **Eficiente em recursos:** muito mais leve que `on_trade` ou `on_position_profit`.

---

## 🔗 Exemplos de uso

### 1) Monitorar mudanças de tickets

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # Faz polling a cada segundo
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Detecta novas posições
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NOVAS] Posições: {new_positions}")

            # Detecta posições fechadas
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[FECHADAS] Posições: {closed_positions}")

            # Detecta novas ordens pendentes
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NOVAS] Ordens: {new_orders}")

            # Detecta ordens pendentes removidas
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVIDAS] Ordens: {removed_orders}")

            # Mostra o estado atual
            print(f"[STATUS] Posições: {len(current_positions)}, "
                  f"Ordens: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Parando o monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Alerta sobre mudanças na contagem de posições

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # Alerta sobre mudanças
            if current_count > prev_count:
                print(f"\n[ALERTA] {current_count - prev_count} posição(ões) ABERTA(S)")
                print(f"   Total de posições: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERTA] {prev_count - current_count} posição(ões) FECHADA(S)")
                print(f"   Posições restantes: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nParando os alertas...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Acompanhar estatísticas de posições/ordens

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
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
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Atualiza as contagens máximas
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Conta aberturas/fechamentos
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Imprime as estatísticas
        print("\n" + "=" * 60)
        print("RELATÓRIO DE ESTATÍSTICAS DE TICKETS")
        print("=" * 60)
        print(f"Duração:           {duration_seconds} segundos")
        print(f"Atualizações recebidas: {stats['updates']}")
        print(f"Máx. de posições:  {stats['max_positions']}")
        print(f"Máx. de ordens:    {stats['max_orders']}")
        print(f"Total abertas:     {stats['total_opened']}")
        print(f"Total fechadas:    {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Rastreia por 5 minutos
asyncio.run(track_ticket_statistics(300))
```

### 4) Limitador de contagem de posições

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[AVISO] Limite de posições atingido!")
                print(f"   Posições atuais: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOQUEIO] Novas posições devem ser bloqueadas\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Posições: {position_count}/{max_positions} "
                      f"({available} vagas disponíveis)")

    except KeyboardInterrupt:
        print("\nParando o limitador...")

    finally:
        await account.channel.close()

# Alerta quando 5 ou mais posições estão abertas
asyncio.run(position_count_limiter(5))
```

### 5) Logger de mudanças de tickets para arquivo

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # Registra novas posições
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Posição aberta: {ticket}")

                # Registra posições fechadas
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Posição fechada: {ticket}")

                # Registra novas ordens
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordem criada: {ticket}")

                # Registra ordens removidas
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordem removida: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nParando o logger...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Dashboard leve de monitoramento de posições

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # Limpa a tela
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"DASHBOARD DE MONITORAMENTO DE POSIÇÕES")
            print("=" * 70)
            print(f"Tempo de execução: {runtime}")
            print(f"Horário do servidor: {server_time}")
            print(f"Última atualização: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nPosições abertas: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (nenhuma)")

            print(f"\nOrdens pendentes: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (nenhuma)")

            print("\n" + "=" * 70)
            print("Pressione Ctrl+C para parar")

    except KeyboardInterrupt:
        print("\n\nParando o dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Veja também

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Obtém um snapshot dos tickets (uma vez)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obtém os dados completos da posição (uma vez)
* [OnTrade](./on_trade.md) - Transmite eventos de trade detalhados
* [OnPositionProfit](./on_position_profit.md) - Transmite atualizações de lucro das posições
