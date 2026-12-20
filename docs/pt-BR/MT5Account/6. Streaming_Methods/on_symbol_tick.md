# Transmitir Ticks de Símbolos em Tempo Real

> **Solicitação:** assinar dados de tick em tempo real para os símbolos especificados.

**Informações da API:**

* **API Python:** `MT5Account.on_symbol_tick(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.SubscriptionService`
* **Definição proto:** `OnSymbolTick` (definido em `mt5-term-api-subscriptions.proto`)

### RPC

* **Serviço:** `mt5_term_api.SubscriptionService`
* **Método:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Cliente de baixo nível (gerado):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Só o essencial

* **O que é.** Stream em tempo real de ticks de preço para os símbolos especificados.
* **Por que você precisa.** Monitorar preços ao vivo, implementar estratégias baseadas em tick, acompanhar movimentos do mercado.
* **Alta frequência.** Pode gerar muitas atualizações por segundo durante trading ativo.

---

## 🎯 Propósito

Use-o para:

* Monitorar mudanças de preço em tempo real para símbolos
* Implementar estratégias de trading baseadas em tick
* Acompanhar spreads bid/ask em tempo real
* Construir dashboards de preços ao vivo
* Detectar movimentos de preço imediatamente
* Coletar dados de tick para análise


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Assina dados de tick em tempo real para os símbolos especificados.

        Yields:
            OnSymbolTickData: Stream assíncrono de respostas com dados de tick.
        """
```

**Mensagem de solicitação:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Nomes dos símbolos a assinar (por exemplo, ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar o streaming (opcional)   |

---

## ⬆️ Saída - Async Generator

Retorna um async generator que produz objetos `OnSymbolTickData`.

**Campos de OnSymbolTickData:**

| Campo                         | Tipo                      | Descrição                            |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Dados do tick (veja abaixo)          |
| `terminal_instance_guid_id`   | `str`                     | Identificador da instância do terminal |

**Campos de MrpcSubscriptionMqlTick:**

| Campo         | Tipo                          | Descrição                                |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Nome do símbolo                          |
| `time`        | `google.protobuf.Timestamp`   | Horário da última atualização de preço   |
| `time_msc`    | `int64`                       | Horário da última atualização de preço (milissegundos) |
| `bid`         | `float64`| Preço Bid atual                          |
| `ask`         | `float64`| Preço Ask atual                          |
| `last`        | `float64`| Preço do último negócio (Last)           |
| `volume`      | `uint64` | Volume para o preço Last atual           |
| `volume_real` | `float64`| Volume para o preço Last atual (real)    |
| `flags`       | `uint32` | Flags do tick (indicação de buy/sell)    |


---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[OnSymbolTick - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Notas e dicas

* **Reconexão automática:** todos os métodos de streaming do `MT5Account` têm proteção embutida contra erros gRPC transitórios, com reconexão automática via `execute_stream_with_reconnect`.
* **Async generator:** o método retorna um async generator - use `async for` para consumir os dados.
* **Múltiplos símbolos:** você pode assinar vários símbolos em um único stream.
* **Cancelamento:** passe um `asyncio.Event` e chame `event.set()` para parar o stream de forma elegante.
* **Alta frequência:** os streams de tick podem ser de frequência muito alta - garanta que seu processamento seja eficiente.
* **Gerenciamento de recursos:** sempre cancele os streams quando terminar para liberar recursos.
* **Tratamento de erros:** os erros são lançados como exceções - envolva em try/except para o tratamento de erro.
* **Tratamento de UUID:** o UUID da instância do terminal é gerado automaticamente pelo servidor se não for fornecido.
  Para controle explícito (por exemplo, em cenários de streaming), passe `id_=uuid4()` ao construtor.

---

## 🔗 Exemplos de uso

### 1) Monitorar ticks ao vivo de EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Assina os ticks de EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Parando o stream de ticks...")

    finally:
        await account.channel.close()

# Executa
asyncio.run(monitor_ticks())
```

### 2) Monitorar múltiplos símbolos com cancelamento

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Cria o evento de cancelamento
    cancel_event = asyncio.Event()

    # Para após 30 segundos
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nParando o stream...")

    try:
        # Inicia a task de cancelamento automático
        cancel_task = asyncio.create_task(auto_cancel())

        # Assina múltiplos símbolos
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # para pares de 4 dígitos

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Acompanhar estatísticas de spread bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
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
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Para após 60 segundos
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # Imprime as estatísticas
        print("\n=== Estatísticas de spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Ticks recebidos: {len(spread_list)}")
            print(f"  Spread médio: {avg_spread * 10000:.1f} pips")
            print(f"  Spread mínimo: {min_spread * 10000:.1f} pips")
            print(f"  Spread máximo: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Sistema de alertas de preço

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Define os alertas de preço
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Verifica o limite superior
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERTA] bid de {symbol} {tick.bid:.5f} "
                          f"está ACIMA de {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Verifica o limite inferior
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERTA] bid de {symbol} {tick.bid:.5f} "
                          f"está ABAIXO de {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Para se todos os alertas foram disparados
            if len(triggered) == len(alerts) * 2:
                print("\nTodos os alertas foram disparados. Parando...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Logger de ticks em tempo real para CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # Para após 5 minutos
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Abre o arquivo CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Grava no CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"{tick_count} ticks registrados...")
                    csvfile.flush()  # Descarrega para o disco

        await stop_task
        print(f"\nTotal de ticks registrados: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Monitoramento concorrente de ticks com tasks

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Processa os ticks de EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Limita a taxa de saída

async def process_gbpusd_ticks(account):
    """Processa os ticks de GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Limita a taxa de saída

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

    try:
        # Executa múltiplos streams de forma concorrente
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nParando os streams...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Veja também

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Obtém o snapshot do tick atual (uma vez)
* [OnTrade](./on_trade.md) - Transmite eventos de trade
* [OnPositionProfit](./on_position_profit.md) - Transmite atualizações de lucro das posições
