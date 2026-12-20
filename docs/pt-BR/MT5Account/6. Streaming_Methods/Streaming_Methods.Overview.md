# MT5Account - Streaming Methods - Visão geral

> Streams em tempo real: ticks, trades, atualizações de lucro, log de transações. Use esta página para escolher a API certa para assinaturas em tempo real.

## 📁 O que vive aqui

### Atualizações de preço em tempo real

* **[on_symbol_tick](./on_symbol_tick.md)** - stream de ticks em tempo real para símbolos.

### Eventos de trading

* **[on_trade](./on_trade.md)** - mudanças de posição/ordem (aberta, fechada, modificada).
* **[on_trade_transaction](./on_trade_transaction.md)** - log de transações detalhado (trilha de auditoria completa).

### Monitoramento de posições

* **[on_position_profit](./on_position_profit.md)** - atualizações periódicas de lucro/prejuízo.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - listas de tickets periódicas (leve).

---

## 📚 Tutoriais passo a passo

**Observação:** os métodos de streaming são APIs baseadas em async generator. Consulte as páginas de cada método para exemplos detalhados de padrões asyncio e tratamento de eventos.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Exemplos detalhados de streaming de ticks
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Padrões de monitoramento de eventos de trade
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Exemplos de logging de transações
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Padrões de monitoramento de P&L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Exemplos de rastreamento de tickets

---

## 🧭 Em bom português

* **on_symbol_tick** -> **transmitir preços ao vivo** para símbolos (atualizações de Bid, Ask, volume).
* **on_trade** -> **monitorar eventos de trade** (posição aberta/fechada/modificada).
* **on_trade_transaction** -> **log de auditoria detalhado** de todas as operações de trading.
* **on_position_profit** -> **atualizações periódicas de P&L** para posições abertas.
* **on_positions_and_pending_orders_tickets** -> **listas de tickets periódicas** (monitoramento leve).

> Regra prática: precisa de **preços ao vivo** -> `on_symbol_tick`; precisa de **notificações de trade** -> `on_trade`; precisa de **auditoria detalhada** -> `on_trade_transaction`; precisa de **monitoramento de P&L** -> `on_position_profit`.

---

## Escolha rápida

| Se você precisa de...                            | Use                                         | Retorna (async stream)             | Entradas principais                 |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Ticks de preço em tempo real                     | `on_symbol_tick`                            | OnSymbolTickData                   | Lista de nomes de símbolos          |
| Notificações de eventos de trade                 | `on_trade`                                  | OnTradeData                        | *(nenhuma)*                         |
| Log de auditoria de transações detalhado         | `on_trade_transaction`                      | OnTradeTransactionData             | *(nenhuma)*                         |
| Atualizações de lucro/prejuízo em tempo real     | `on_position_profit`                        | OnPositionProfitData               | Intervalo (ms), flag ignore_empty   |
| Mudanças de lista de tickets em tempo real       | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Intervalo (ms)                  |

---

## ℹ️ Referências cruzadas e pegadinhas

* **Streaming = async generators** - Os métodos retornam async generators; use `async for` para consumir os dados.
* **Cancelamento** - Use `asyncio.Event` e chame `event.set()` para parar os streams de forma elegante.
* **Async generators (não `await`)** - Os métodos de streaming retornam async generators e são consumidos com `async for`, não chamados com um simples `await`.
* **on_symbol_tick** - Alta frequência; pode gerar muitas atualizações por segundo.
* **on_trade** - Disparado em cada evento de trade (abertura, fechamento, modificação, exclusão).
* **on_trade_transaction** - O mais detalhado; inclui todos os tipos e estados de transação.
* **on_position_profit** - Atualizações periódicas nos intervalos especificados (por exemplo, a cada 500ms).
* **Gerenciamento de recursos** - Sempre cancele os streams quando terminar para fechar conexões e liberar recursos.
* **Tratamento de erros** - Os erros são lançados como exceções; envolva em try/except para o tratamento de erro.
* **Reconexão automática** - Todos os streams têm reconexão embutida via `execute_stream_with_reconnect`.

---

## 🟢 Snippets mínimos

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Transmite ticks ao vivo para EURUSD
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("Parando...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Monitora eventos de trade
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

            if event.new_positions:
                print(f"Novas posições: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Posições fechadas: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Monitora lucro/prejuízo das posições
async def monitor_pnl():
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# Monitora tickets de posições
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

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"Posições abertas: {len(update.position_tickets)}")
            print(f"Ordens pendentes: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Log de transações detalhado
async def transaction_log():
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
            print(f"Transação: Ordem #{tx.order_ticket}, "
                  f"Negócio #{tx.deal_ticket}, Estado: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Múltiplos streams com cancelamento
async def multiple_streams():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] Evento recebido")

    try:
        # Executa múltiplos streams de forma concorrente
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Para todos após 30 segundos
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Usando evento de cancelamento para encerramento elegante
async def stream_with_cancellation():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def handle_keyboard_interrupt():
        """Aguarda Ctrl+C e dispara o cancelamento"""
        try:
            await asyncio.Event().wait()  # Aguarda para sempre
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Cria a task para tratar a interrupção de teclado
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream com suporte a cancelamento
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nParando o stream de forma elegante...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Veja também

* **Informações da conta:** [account_summary](../1.%20Account_Information/account_summary.md) - obtém o estado atual da conta
* **Posições:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - obtém um snapshot das posições atuais
* **Informações do símbolo:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - obtém um snapshot do preço atual
