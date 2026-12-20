## on_trade — Como funciona

---

## 📌 Visão geral

`on_trade()` é um método de streaming de baixo nível para assinar **todos os eventos de trading da conta** em tempo real.

Ele fornece um stream unificado de mudanças relacionadas a:

* posições
* ordens
* negócios

O método não separa os eventos em streams diferentes e não executa lógica de negócio. Ele apenas **registra o fato de que o estado de trading mudou**, deixando a interpretação e a reação inteiramente no lado do usuário.

Neste exemplo, `on_trade()` é usado como um **logger de trading universal**, acompanhando e exibindo todos os tipos de eventos de trading.

---

## Assinatura do método

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Características principais:

* método de streaming assíncrono (`async for`)
* retorna um stream de eventos de trading da conta
* combina posições, ordens e negócios
* não possui timeout embutido
* pode ser interrompido via `cancellation_event` ou interrupção externa

---

## 🧩 Exemplo de código — Logger de eventos de trading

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

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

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

---

## 🟢 Explicação detalhada

---

### 1️⃣ Assinando os eventos de trading

```python
async for trade_data in account.on_trade():
```

Uma assinatura do stream de mudanças de trading é criada:

* o servidor envia atualizações sobre qualquer evento de trading
* o stream opera continuamente
* cada iteração é um **lote de mudanças**, não um único evento

---

### 2️⃣ O contêiner de eventos `event_data`

```python
event = trade_data.event_data
```

`event_data` contém listas de mudanças agrupadas por tipo:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Cada lista pode estar vazia ou conter vários elementos.

---

### 3️⃣ Processando os eventos como listas

```python
for pos in event.new_positions:
```

Uma única atualização de trading pode incluir **vários eventos do mesmo tipo**.

Portanto:

* o processamento é sempre feito por meio de loops
* não se pode assumir um objeto por atualização
* o código é resiliente a alta atividade de trading

---

### 4️⃣ Registrando os fatos dos eventos

Para cada evento detectado:

* o horário local é registrado
* o contador de eventos é incrementado
* o tipo do evento e seu índice são exibidos

Exemplo de log:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ Contador de eventos

```python
event_count += 1
```

O contador é usado para:

* monitorar a atividade do stream
* estatísticas de depuração
* saída periódica do estado do logger

```python
if event_count % 10 == 0:
```

A cada 10 eventos, um resumo intermediário é exibido.

---

### 6️⃣ Encerramento do stream

Neste exemplo, o stream é considerado infinito:

* o encerramento é feito manualmente (`Ctrl+C`)
* `KeyboardInterrupt` é explicitamente capturado
* a conexão é fechada corretamente

---

## Modelo final de responsabilidade

**`on_trade()`**:

* entrega os eventos de trading
* combina posições, ordens e negócios
* não interpreta as mudanças
* não toma decisões de trading

**Código do usuário**:

* escolhe quais eventos processar
* implementa a lógica de reação ou de logging
* gerencia o tempo de vida do stream

---

## Resumo

Este exemplo ilustra o padrão de streaming unificado de eventos de trading:

**assinar → receber eventos de trade → classificar por tipo → processar cada categoria**

Pontos-chave:

* `on_trade()` entrega um stream unificado de toda a atividade de trading (posições, ordens, negócios)
* cada atualização pode conter vários tipos de evento simultaneamente
* o código do usuário é responsável por:
  * iterar pelas listas de eventos (`new_positions`, `disappeared_positions`, etc.)
  * classificar os tipos de evento
  * implementar a lógica de negócio por tipo de evento
  * registrar ou reagir às mudanças

A API atua como uma fonte abrangente de eventos de trading, combinando posições, ordens e negócios em um único stream, enquanto todo o tratamento de eventos e a lógica de negócio permanecem inteiramente no lado do usuário.
