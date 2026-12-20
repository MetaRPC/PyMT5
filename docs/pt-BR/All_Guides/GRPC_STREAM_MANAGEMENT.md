# Guia de gerenciamento de streaming e assinaturas gRPC

> **Guia completo** para trabalhar com assinaturas em tempo real no PyMT5

Este documento aborda:

- ✅ **Como assinar corretamente** os streams de dados de mercado
- ✅ **Como parar as assinaturas** sem vazamentos de recursos
- ✅ **Padrões comuns** do simples ao avançado
- ✅ **Arquitetura** e mecanismos de segurança integrados
- ✅ **Solução de problemas** e boas práticas

---

## Índice

1. [Início rápido - Assinatura simples](#inicio-rapido-assinatura-simples)
2. [Métodos de streaming disponíveis](#metodos-de-streaming-disponiveis)
3. [Padrões completos (Simples → Avançado)](#padroes-completos-simples-avancado)
4. [Problema: por que os streams precisam de gerenciamento](#problema-por-que-os-streams-precisam-de-gerenciamento)
5. [Soluções e boas práticas](#solucoes-e-boas-praticas)
6. [Exemplos avançados com Enums](#exemplos-avancados-com-enums)
7. [Múltiplos streams simultâneos](#multiplos-streams-simultaneos)
8. [Arquitetura e segurança](#notas-de-arquitetura)
9. [Solução de problemas](#solucao-de-problemas-e-vazamentos-de-async-tasks)

---

## Início rápido - Assinatura simples

### 1️⃣ Padrão mais simples (timeout automático)

**Use asyncio.wait_for** - para automaticamente após o tempo expirar:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Configurar a conexão
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Transmitir por 10 segundos - para automaticamente!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream finalizado")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(main())
```

**Quando usar:** exemplos rápidos, testes, sessões de monitoramento curtas

---

### 2️⃣ Padrão de controle manual

**Para controle total** - você decide quando parar:

```python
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

    # ✅ Criar o cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Preço: {tick.bid:.5f}")

    # Iniciar o monitoramento em segundo plano
    monitor_task = asyncio.create_task(monitor_prices())

    # ... fazer outro trabalho ...

    # Parar quando necessário
    await asyncio.sleep(5)
    cancel_event.set()  # Sinalizar o stream para parar
    await asyncio.sleep(0.5)  # Dar tempo ao stream para limpar

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(main())
```

**Quando usar:** monitoramento de longo prazo, serviços em segundo plano, aplicações em produção

---

## Métodos de streaming disponíveis

### MT5Account (streams de baixo nível)

Todos os métodos de streaming retornam **async generators** que produzem objetos de dados.

| Método | Descrição | Retorna (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Ticks de preço em tempo real para os símbolos | `OnSymbolTickData` |
| `on_trade()` | Eventos de trade (ordens executadas, modificadas, etc.) | `OnTradeData` |
| `on_position_profit()` | Atualizações de P&L das posições | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Tickets de ordens/posições | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Eventos de transação de trade de baixo nível | `OnTradeTransactionData` |

**Todos suportam o parâmetro `cancellation_event` para parada controlada!**

**Documentação:**

- [Visão geral dos métodos de streaming](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Exemplos:**

- `examples/1_lowlevel/03_streaming_methods.py` - exemplos de streaming de baixo nível

- `examples/2_service/05_service_streaming.py` - exemplos de streaming de nível intermediário

---

## Padrões completos (Simples → Avançado)

### Padrão 1: Exemplo rápido (5-10 segundos)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Timeout automático - perfeito para testes
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(quick_stream_example())
# Para após 5 ticks ou 10 segundos automaticamente ✅
```

---

### Padrão 2: Streaming limitado por eventos

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Máximo de eventos ({max_events}) atingido - parando")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Aguardar a limpeza controlada
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(event_limited_streaming())
```

---

### Padrão 3: Parada baseada em condição

```python
async def condition_based_stop():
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

    try:
        # ✅ Parar quando uma condição específica for atingida
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Preço: {tick.bid:.5f}")

            # Parar se o preço cruzar o limite
            if tick.bid > 1.10000:
                print("Preço-alvo atingido!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(condition_based_stop())
```

---

### Padrão 4: Serviço em segundo plano com controle manual

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Iniciar o monitoramento em segundo plano"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Loop interno de monitoramento"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Processar cada tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Sua lógica aqui...

    async def stop(self):
        """Parar o monitoramento de forma controlada"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Dar tempo para limpar
            await self.task

# Uso:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Monitorando... Pressione Ctrl+C para parar")
    await asyncio.sleep(30)  # Monitorar por 30 segundos

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(main())
```

---

## Problema: por que os streams precisam de gerenciamento

Ao trabalhar com streaming gRPC no PyMT5, entender o ciclo de vida do stream é fundamental:

**As assinaturas de stream** (`on_symbol_tick`, `on_trade`, etc.) são **async tasks ativas com conexões de rede** que continuam rodando até serem explicitamente paradas.

---

## Explicação do problema

### O que acontece sem a limpeza adequada

```python
# ❌ RUIM: o stream continua rodando para sempre
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEMA: o stream ainda está rodando em segundo plano!
                   # ❌ PROBLEMA: a conexão gRPC não foi fechada!

    # ❌ O stream continua consumindo recursos
    # ❌ A conexão de rede permanece aberta
    # ❌ A memória se acumula gradualmente
```

**Resultado:**

- A async task em segundo plano continua consumindo recursos
- O terminal MT5 continua enviando atualizações
- **Vazamento de async task** - as tasks se acumulam no event loop
- A conexão de rede permanece aberta
- Múltiplos streams abandonados = **vazamento grave de recursos**

---

## Soluções e boas práticas

## Solução 1: Sempre use cancellation_event ✅

### Padrão 1: Crie o cancellation_event cedo

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ CRÍTICO: criar o cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Passar para o stream
        ):
            tick = tick_data.symbol_tick
            print(f"Preço: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ CORRETO: sinalizar para parar
                break

    finally:
        # ✅ CRÍTICO: dar tempo ao stream para limpar
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(proper_cancellation())
```

### Padrão 2: Timeout com asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Preço: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Para automaticamente após 30 segundos
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream atingiu o timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(timeout_pattern())
```

---

## Solução 2: Sempre faça a limpeza no bloco finally ✅

**CRÍTICO:** sempre desconecte e aguarde a limpeza do stream

### ✅ CORRETO - Limpeza adequada

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Processar os dados...
            pass

    finally:
        # ✅ CRÍTICO: sequência de limpeza adequada
        # Passo 1: sinalizar todos os streams para parar
        cancel_event.set()

        # Passo 2: aguardar a limpeza controlada (0.5-1.0 segundos)
        await asyncio.sleep(0.5)

        # Passo 3: fechar o channel gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(proper_cleanup())
```

---

## Erros comuns de streaming

### ❌ Erro 1: Sem cancellation event

```python
# ❌ ERRADO: não há como parar o stream de forma controlada
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Se você quiser parar - VOCÊ NÃO CONSEGUE parar de forma controlada!
```

**Correção:**
```python
# ✅ CORRETO: pode parar de forma controlada a qualquer momento
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Agora pode chamar cancel_event.set() para parar
```

---

### ❌ Erro 2: Break sem limpeza

```python
# ❌ ERRADO: o break não limpa os recursos
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ O stream ainda está rodando!

    # ❌ Sem limpeza - os recursos vazam!
```

**Correção:**
```python
# ✅ CORRETO: limpeza adequada no finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Tempo para limpeza
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")
```

---

### ❌ Erro 3: Sem disconnect

```python
# ❌ ERRADO: o channel nunca é fechado
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Processar...
        pass

    # ❌ Esqueceu de desconectar - vazamento de conexão!
```

**Correção:**
```python
# ✅ CORRETO: sempre desconecte no finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Processar...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ CRÍTICO: fecha o channel gRPC
```

---

## Exemplos avançados com Enums

### Exemplo 1: Filtrar eventos de trade por tipo

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Monitorar eventos de trade e filtrar por tipo usando enums protobuf.
    Mostra como trabalhar com SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Usando enums protobuf para filtrar
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Monitorando transações de trade (filtradas por tipo)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filtrar por tipo de transação usando enums
                if tx.type == ORDER_ADD:
                    print(f"[NOVA ORDEM] Ticket={tx.order_ticket}, Símbolo={tx.symbol}, "
                          f"Preço={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDEM EXCLUÍDA] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NOVO NEGÓCIO] Negócio={tx.deal_ticket}, Ordem={tx.order_ticket}, "
                          f"Símbolo={tx.symbol}, Preço={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(filter_trade_events())
```

---

### Exemplo 2: Ordenar e filtrar posições por lucro

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Monitorar os lucros das posições e ordenar por P&L.
    Mostra o processamento avançado de dados com streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Monitorando posições (ordenadas por lucro)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Coletar todas as posições atualizadas
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Ordenar por lucro (decrescente - vencedoras primeiro)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[ATUALIZAÇÃO] Total de posições: {len(positions_sorted)}")
            print(f"{'Símbolo':<10} {'Ticket':<10} {'Lucro':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Mostrar as 5 maiores vencedoras e as 5 maiores perdedoras
            for pos in positions_sorted[:5]:  # 5 maiores vencedoras
                status = "✅ LUCRO" if pos.profit > 0 else "❌ PREJUÍZO"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... posições intermediárias omitidas ...")

            for pos in positions_sorted[-5:]:  # 5 maiores perdedoras
                status = "✅ LUCRO" if pos.profit > 0 else "❌ PREJUÍZO"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Calcular estatísticas
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Total P&L: {total_profit:+.2f} | Vencedoras: {winners} | Perdedoras: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Exemplo 3: Filtrar ordens por estado e tipo

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Monitorar eventos de trade e filtrar ordens por estado e tipo.
    Mostra filtragem complexa usando múltiplos enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Definir valores de enum para filtrar
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Monitorando ordens pendentes (filtradas por estado)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Processar novas ordens - filtrar apenas ordens limit pendentes
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NOVA PENDENTE] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Processar ordens com estado alterado - mostrar apenas preenchidas ou canceladas
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[PREENCHIDA] Ordem #{current.ticket} foi preenchida: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELADA] Ordem #{current.ticket} foi cancelada: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Exemplo 4: Agregação de ticks de múltiplos símbolos com ordenação

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Agregar ticks de múltiplos símbolos e ordenar por spread.
    Mostra o processamento avançado de dados com múltiplos símbolos.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Rastrear o último tick de cada símbolo
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Monitorando {len(symbols)} símbolos, ordenando por spread...")
        print("-" * 80)

        update_interval = 5  # Imprimir os resultados ordenados a cada 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Atualizar o último tick do símbolo
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ A cada N ticks, mostrar o resumo ordenado
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Resumo de ticks (ordenado por spread):")
                print("-" * 80)
                print(f"{'Rank':<6} {'Símbolo':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Calcular os spreads e ordenar
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Ordenar por spread (crescente - o mais estreito primeiro)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Exibir os resultados ordenados
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Para pares de 4 dígitos
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Total de ticks recebidos: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Múltiplos streams simultâneos

### Exemplo: Executar múltiplos streams simultaneamente

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Executar múltiplos métodos de streaming simultaneamente.
    Mostra o gerenciamento adequado de múltiplos streams.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Um único cancellation event para TODOS os streams
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Monitorar dados de tick"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Monitorar eventos de trade"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Evento recebido: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Monitorar os lucros das posições"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} posições atualizadas")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Parada automática após a duração"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Parando automaticamente após {duration} segundos...")
        cancel_event.set()

    try:
        print("Iniciando múltiplos streams simultâneos...")
        print("-" * 60)

        # ✅ Executar todos os streams simultaneamente
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Parar todos após 30 segundos
        )

    finally:
        # ✅ Garantir que o cancellation event esteja definido
        cancel_event.set()

        # ✅ Aguardar a limpeza de todos os streams
        await asyncio.sleep(0.5)

        # ✅ Desconectar (fecha o channel)
        try:
            await account.disconnect()
            print("[DONE] Todos os streams foram parados de forma controlada")
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Notas de arquitetura

### Como o streaming em Python funciona no MT5Account

**🔑 Entendimento essencial:**

**TODOS os métodos de streaming** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) usam internamente o **mesmo mecanismo oculto**: `execute_stream_with_reconnect`.

É por isso que:
- O comportamento do loop while se aplica a **TODAS** as operações de streaming
- O mecanismo `cancellation_event` é obrigatório para **TODOS** os métodos de streaming
- As regras de limpeza de recursos são **idênticas** para todas as operações de streaming

**Os usuários não veem isso diretamente** - quando você chama `account.on_symbol_tick()`, internamente ele chama `execute_stream_with_reconnect`, que contém o loop de reconexão infinito.

**Fluxo de dados:**

```
Código do usuário (loop async for)
    ↓
Gerador assíncrono (produz dados)
    ↓
execute_stream_with_reconnect (async task em segundo plano)
    ↓
gRPC ClientStream
    ↓
Rede (até o terminal MT5)
```

**Propagação do cancelamento:**
```
Código do usuário → cancellation_event → gerador assíncrono → chamada gRPC → Rede
```

**Quando você define cancellation_event:**

1. O usuário chama `cancel_event.set()` no seu código
2. O loop while verifica a condição na próxima iteração:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Após .set() → ambas as condições False → o loop PARA
   ```
3. A iteração atual termina (o async for entrega o último dado)
4. o bloco `finally` é executado → `stream.cancel()` fecha o stream gRPC ✅
5. O loop é interrompido (nenhum novo stream é criado)
6. A conexão de rede é fechada
7. Os recursos são liberados ✅

**Ponto-chave:** o loop while verifica `cancellation_event.is_set()` **a cada iteração**. Chamar `.set()` faz o loop sair depois que o stream atual termina.

### Mecanismo de limpeza do MT5Account

⚠️ **Importante:** esse mecanismo é **interno a TODOS os métodos de streaming**. Quando você chama qualquer método de streaming (`on_symbol_tick`, `on_trade`, etc.), você está, na verdade, usando `execute_stream_with_reconnect` nos bastidores.

O método `execute_stream_with_reconnect` tem uma lógica de reconexão integrada com limpeza automática do stream:

```python
# No MT5Account (estrutura real)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ CRÍTICO: loop de reconexão infinito
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Entregar os dados ao usuário
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Erro de rede → tentar reconectar
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ SEMPRE fecha o stream gRPC atual

        # Lógica de reconexão
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ O loop continua → cria um NOVO stream
        else:
            break  # Sair apenas aqui
```

**O que isso significa:**

✅ **O que ele FAZ:**
- Fecha o stream gRPC atual automaticamente (no bloco `finally`)
- Trata erros de rede com reconexão automática
- Limpa os recursos de cada stream individual

⚠️ **O que ele NÃO faz:**
- **Parar o loop de reconexão** sem `cancellation_event`
- **Impedir que novos streams** sejam criados

**Entendimento essencial:**

```python
# ❌ SEM cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Sem cancellation_event!
    if count >= 10:
        break  # O usuário dá break → o stream atual fecha ✅
                # MAS o loop while continua → cria um NOVO stream ❌
                # → VAZAMENTO: o stream órfão continua rodando

# ✅ COM cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Para o loop while ✅
        break               # O stream atual fecha ✅
                            # → LIMPO: nenhum novo stream é criado
```

**Conclusão:**

- ✅ `stream.cancel()` limpa o stream **atual**
- ❌ **Apenas** `cancellation_event.set()` para o **loop while de reconexão**
- 🔑 **Como funciona**: `while cancellation_event is None or not cancellation_event.is_set()` verifica a cada iteração
- 🔴 **Sem cancellation_event** → a condição do while é sempre True → o loop roda para sempre → **VAZAMENTO**
- 🔴 **Com cancellation_event mas sem .set()** → a condição do while permanece True → o loop roda para sempre → **VAZAMENTO**
- ✅ **Com cancellation_event.set()** → a condição do while se torna False → o loop para → **LIMPO**
- ✅ **Você DEVE chamar `disconnect()`** para liberar a conexão gRPC (ele fecha o channel)

---

## Recomendações

### ✅ FAÇA:

1. **Sempre use `cancellation_event`** com os métodos de streaming
2. **Sempre chame `cancel_event.set()`** antes de sair
3. **Sempre use blocos `try/finally`** para a limpeza
4. **Sempre aguarde 0.5-1.0 segundos** depois de definir cancellation_event
5. **Sempre desconecte** no bloco finally: `await account.disconnect()`
6. **Use `asyncio.wait_for()`** para timeouts automáticos
7. **Use `asyncio.gather()`** para executar múltiplos streams simultaneamente

### ❌ NÃO FAÇA:

1. **Nunca inicie o streaming sem cancellation_event**
2. **Nunca dê break no loop sem definir cancellation_event**
3. **Nunca esqueça o bloco finally** com o código de limpeza
4. **Nunca pule o período de espera** após o cancelamento
5. **Nunca deixe o channel aberto** após o streaming
6. **Nunca ignore as exceções** dos streams

---

## Solução de problemas e vazamentos de async tasks

### Verificando vazamentos de tasks

```python
import asyncio

async def check_task_leaks():
    # Antes do streaming
    before = len(asyncio.all_tasks())
    print(f"Tasks antes: {before}")

    # Seu código de streaming aqui...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Aviso de desconexão: {e}")

    # Depois do streaming (aguardar um pouco pela limpeza)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tasks depois: {after}")
    print(f"Tasks vazadas: {after - before}")
    # Deve ser 0-1 se a limpeza for feita corretamente

asyncio.run(check_task_leaks())
```

### Depurando tasks pendentes

```python
import asyncio

async def debug_pending_tasks():
    # Obter todas as tasks
    tasks = asyncio.all_tasks()

    print(f"Total de tasks pendentes: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Done: {task.done()}")
        if not task.done():
            print(f"  ⚠️  AINDA RODANDO!")
        print()
```

### Padrões comuns de vazamento

1. **Não usar cancellation_event:**
   ```python
   # ❌ Vazamento: o stream nunca para
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Esqueceu o parâmetro cancellation_event
       pass
   ```

2. **Não definir cancellation_event:**
   ```python
   # ❌ Vazamento: o stream continua rodando após o break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Esqueceu cancel_event.set()
   ```

3. **Não fechar o channel:**
   ```python
   # ❌ Vazamento: a conexão permanece aberta
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Esqueceu await account.disconnect()
   ```

---

## Veja também

* **[Visão geral dos métodos de streaming](../MT5Account/MT5Account.Master.Overview.md)** - documentação completa dos métodos de streaming
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - referência de streaming de ticks
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - referência de eventos de trade
* **[Documentação do asyncio em Python](https://docs.python.org/3/library/asyncio.html)** - guia oficial do asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - guia oficial do gRPC em Python

---

**Lembre-se:** os streams são ferramentas poderosas para dados de mercado em tempo real, mas exigem um gerenciamento adequado do ciclo de vida. Domine o cancellation_event, sempre faça a limpeza nos blocos finally, e seu código de streaming será robusto e livre de vazamentos. Bom streaming! 🚀
