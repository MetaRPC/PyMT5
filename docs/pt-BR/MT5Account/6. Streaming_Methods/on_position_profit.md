# Transmitir Lucro/Prejuízo de Posições em Tempo Real

> **Solicitação:** assinar atualizações de lucro/prejuízo em tempo real para posições abertas.

**Informações da API:**

* **API Python:** `MT5Account.on_position_profit(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.SubscriptionService`
* **Definição proto:** `OnPositionProfit` (definido em `mt5-term-api-subscriptions.proto`)

### RPC

* **Serviço:** `mt5_term_api.SubscriptionService`
* **Método:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Cliente de baixo nível (gerado):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Só o essencial

* **O que é.** Stream periódico de atualizações de lucro/prejuízo das posições.
* **Por que você precisa.** Monitorar P&L, implementar lógica de stop-loss, acompanhar o desempenho da conta.
* **Atualizações periódicas.** Atualizações enviadas nos intervalos especificados (por exemplo, a cada 500ms).

---

## 🎯 Propósito

Use-o para:

* Monitorar lucro/prejuízo em tempo real para posições abertas
* Implementar lógica dinâmica de stop-loss e take-profit
* Acompanhar o desempenho da conta em tempo real
* Configurar alertas de lucro/prejuízo
* Construir dashboards de P&L em tempo real
* Detectar mudanças de posição imediatamente

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OnPositionProfit - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Assina atualizações de lucro em tempo real para posições abertas.

        Yields:
            OnPositionProfitData: Dados de atualização de lucro.
        """
```

**Mensagem de solicitação:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Intervalo em milissegundos para fazer polling no servidor |
| `ignore_empty`       | `bool`                         | Pula os frames sem alteração (padrão: True)   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar o streaming (opcional)   |

---

## ⬆️ Saída - Async Generator

Retorna um async generator que produz objetos `OnPositionProfitData`.

**Campos de OnPositionProfitData:**

| Campo                         | Tipo                                   | Descrição                            |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Tipo de atualização                  |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Posições recém-abertas               |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Posições com mudanças de lucro       |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Posições fechadas                    |
| `account_info`                | `OnEventAccountInfo`                   | Informações atuais da conta          |
| `terminal_instance_guid_id`   | `str`                                  | Identificador da instância do terminal |

**Campos de OnPositionProfitPositionInfo:**

| Campo             | Tipo     | Descrição                                |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Índice da posição na lista               |
| `ticket`          | `uint64` | Número do ticket da posição              |
| `profit`          | `double` | Lucro/prejuízo atual                     |
| `position_symbol` | `string` | Símbolo de trading                       |

**Campos de OnEventAccountInfo:**

| Campo             | Tipo     | Descrição                                |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Saldo da conta                           |
| `equity`          | `double` | Patrimônio líquido da conta              |
| `profit`          | `double` | Lucro total                              |
| `margin`          | `double` | Margem utilizada                         |
| `margin_free`     | `double` | Margem livre                             |

**Enum de tipo de posição (SUB_ENUM_POSITION_TYPE):**

| Nome                      | Valor | Descrição                            |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Posição de compra (long)             |
| `SUB_POSITION_TYPE_SELL`  | 1     | Posição de venda (short)             |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Acessa os valores do enum
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** todos os métodos de streaming do `MT5Account` têm proteção embutida contra erros gRPC transitórios, com reconexão automática via `execute_stream_with_reconnect`.
* **Async generator:** o método retorna um async generator - use `async for` para consumir os dados.
* **Intervalo de polling:** escolha o intervalo de acordo com suas necessidades - intervalos mais curtos = atualizações mais frequentes, mas carga maior.
* **Ignore empty:** defina `ignore_empty=True` para pular as atualizações quando nada mudou (recomendado).
* **Três listas:** cada atualização contém `new_positions`, `updated_positions` e `deleted_positions`.
* **Informações da conta:** cada atualização inclui o saldo, o patrimônio e a margem atuais da conta.
* **Gerenciamento de recursos:** sempre cancele os streams quando terminar para liberar recursos.

---

## 🔗 Exemplos de uso

### 1) Monitorar o P&L de todas as posições

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Faz polling a cada 500ms, pula atualizações vazias
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Novas posições
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NOVA] Posição #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Posições atualizadas (lucro alterado)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[ATUALIZAÇÃO] Posição #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Posições fechadas
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[FECHADA] Posição #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L final={pos.profit:.2f}")

            # Resumo da conta
            if update.account_info:
                acc = update.account_info
                print(f"[CONTA] Saldo={acc.balance:.2f}, "
                      f"Patrimônio={acc.equity:.2f}, Lucro={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Parando o stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Dashboard de P&L total em tempo real

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Rastreia todas as posições
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Adiciona novas posições
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Atualiza posições existentes
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Remove posições fechadas
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Calcula o P&L total
            total_profit = sum(profit for _, profit in positions.values())

            # Exibe o dashboard
            print("\033[2J\033[H")  # Limpa a tela
            print("=" * 60)
            print(f"DASHBOARD DE P&L EM TEMPO REAL")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Saldo:    ${acc.balance:,.2f}")
                print(f"Patrimônio: ${acc.equity:,.2f}")
                print(f"Margem:   ${acc.margin:,.2f}")
                print(f"Livre:    ${acc.free_margin:,.2f}")
                print(f"Lucro:    ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nPosições abertas: {len(positions)}")
            print(f"P&L total: ${total_profit:,.2f}\n")

            # Mostra as posições individuais
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nParando o dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Take-profit automático ao atingir a meta de lucro

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
            # Verifica a meta de lucro nas posições atualizadas
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[META] Lucro atingido para #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Fecha a posição
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Fecha tudo
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Sucesso
                        print(f"[SUCESSO] Posição #{pos.ticket} fechada")
                    else:
                        print(f"[FALHA] Não foi possível fechar #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nParando o TP automático...")

    finally:
        await account.channel.close()

# Fecha as posições quando atingem $100 de lucro
asyncio.run(auto_take_profit(100.0))
```

### 4) Proteção por limite de prejuízo

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
            # Verifica prejuízos excessivos
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[AVISO] Limite de prejuízo excedido para #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Fechamento de emergência
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Permite maior slippage em emergência
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGÊNCIA] Posição #{pos.ticket} fechada")
                    else:
                        print(f"[FALHA] Não foi possível fechar: {result.error.description}")

    except KeyboardInterrupt:
        print("\nParando a proteção de prejuízo...")

    finally:
        await account.channel.close()

# Fecha as posições quando perdem mais de $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Rastreador de estatísticas de P&L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Armazenamento de estatísticas
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Adiciona novas posições
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Atualiza as estatísticas
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Marca posições excluídas
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Imprime as estatísticas
        print("\n" + "=" * 70)
        print("RELATÓRIO DE ESTATÍSTICAS DE P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "FECHADA" if s.get('closed') else "ABERTA"
            print(f"\nPosição #{ticket} ({s['symbol']}) - {status}")
            print(f"  Lucro máximo:  ${s['max_profit']:>10,.2f}")
            print(f"  Prejuízo máx.: ${s['max_loss']:>10,.2f}")
            print(f"  Atualizações:  {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  P&L final:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  P&L atual:     ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Rastreia as estatísticas por 5 minutos
asyncio.run(track_pnl_stats(300))
```

### 6) Alerta de lucro total da conta

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Verifica se a meta foi atingida
                if total_profit >= target and not alerted:
                    print(f"\n[META ATINGIDA]")
                    print(f"Lucro total da conta: ${total_profit:.2f}")
                    print(f"Saldo: ${update.account_info.balance:.2f}")
                    print(f"Patrimônio: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Mostra o progresso
                progress = (total_profit / target) * 100
                print(f"\rLucro: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% da meta)", end="")

    except KeyboardInterrupt:
        print("\nParando o alerta...")

    finally:
        await account.channel.close()

# Alerta quando o lucro total atinge $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Veja também

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obtém os detalhes completos da posição (snapshot)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Fecha posições
* [OnSymbolTick](./on_symbol_tick.md) - Transmite atualizações de preço
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Obtém informações da conta (snapshot)
