## on_symbol_tick — Como funciona

---

## 📌 Visão geral

`on_symbol_tick()` é um método de streaming de baixo nível projetado para receber **dados brutos de ticks em tempo real** para um ou vários símbolos.

O método dá acesso a cada tick de mercado (bid / ask), mas **não realiza nenhum cálculo nem mantém estado**. Todas as métricas derivadas, analytics e lógica de trading são implementadas exclusivamente no lado do usuário.

Neste exemplo, o stream de ticks é usado para **coletar estatísticas de spread bid-ask** ao longo de um período de tempo fixo.

---

## Assinatura do método

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Características principais:

* método de streaming assíncrono (`async for`)
* retorna um stream de atualizações de ticks
* não possui mecanismo de parada embutido
* o tempo de vida é totalmente controlado pelo usuário

---

## 🧩 Exemplo de código — Acompanhar estatísticas de spread bid-ask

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

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Estatísticas de Spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Ticks recebidos: {len(values)}")
            print(f"  Spread médio: {avg_spread * 10000:.1f} pips")
            print(f"  Spread mínimo: {min(values) * 10000:.1f} pips")
            print(f"  Spread máximo: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Explicação detalhada

---

### 1️⃣ Preparação do armazenamento de dados

```python
spreads = defaultdict(list)
```

Uma estrutura é criada para acumular os dados do usuário:

* chave — o nome do símbolo de trading
* valor — a lista de valores de spread registrados

O método `on_symbol_tick()` **não agrega nem armazena histórico**, então todas as estatísticas são coletadas manualmente.

---

### 2️⃣ Gerenciamento do tempo de vida do stream

```python
cancel_event = asyncio.Event()
```

O stream não possui um mecanismo de encerramento embutido.

O tempo de vida do stream é totalmente controlado pelo usuário via `cancellation_event`.

---

### 3️⃣ Encerramento assíncrono baseado em timer

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Corrotina auxiliar:

* roda em paralelo com o processamento dos ticks
* aguarda o intervalo de tempo especificado
* encerra o stream corretamente, sem exceptions

---

### 4️⃣ Assinando o stream de ticks

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

Nesta etapa:

* a assinatura é criada para os símbolos especificados
* o servidor começa a enviar atualizações de ticks
* cada iteração do loop corresponde a um tick de mercado

O método retorna um **stream de eventos**, não o estado do mercado.

---

### 5️⃣ Processamento de ticks no lado do usuário

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

É aqui que toda a lógica de negócio é executada:

* cálculo de valores derivados
* agregação de dados
* preparação de analytics

A API atua exclusivamente como fonte de dados nesse processo.

---

### 6️⃣ Encerramento do stream e pós-processamento

Depois que `cancel_event` é definido:

* o stream de dados é encerrado corretamente
* o código do usuário prossegue para a análise
* quaisquer cálculos necessários são realizados

---

### 7️⃣ Pós-processamento e saída das estatísticas

```python
print("\n=== Estatísticas de Spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Ticks recebidos: {len(values)}")
    print(f"  Spread médio: {avg_spread * 10000:.1f} pips")
    print(f"  Spread mínimo: {min(values) * 10000:.1f} pips")
    print(f"  Spread máximo: {max(values) * 10000:.1f} pips")
```

Nesta etapa, o stream já está concluído, e o código trabalha **exclusivamente com os dados acumulados**.

Aqui é realizado o seguinte:

* iteração por todos os símbolos para os quais ticks foram recebidos
* análise dos valores de spread coletados
* cálculo de métricas agregadas

---

#### Número de ticks recebidos

```python
len(values)
```

Mostra:

* quantos eventos de mercado foram recebidos
* a densidade real do stream
* uma avaliação indireta da liquidez do símbolo no período selecionado

---

#### Spread médio

```python
avg_spread = sum(values) / len(values)
```

O valor médio é calculado **após a conclusão do stream**:

* a API não fornece agregados prontos
* os cálculos são realizados no lado do usuário
* a fórmula pode ser modificada para qualquer necessidade

Conversão para pips:

```python
avg_spread * 10000
```

— esta é uma convenção do usuário, não parte da API.

---

#### Spread mínimo e máximo

```python
min(values)
max(values)
```

Permite:

* avaliar a amplitude das flutuações do spread
* identificar valores extremos
* comparar o comportamento de diferentes símbolos

---

## Modelo final de responsabilidade

**`on_symbol_tick()`**:

* entrega eventos brutos de mercado
* não interpreta os dados
* não gerencia o tempo de vida
* não armazena histórico

**Código do usuário**:

* gerencia a assinatura
* determina a duração do processamento
* calcula as métricas
* constrói analytics ou estratégias

---

## Resumo

Este exemplo ilustra o padrão de streaming de dados brutos:

**assinar → receber ticks brutos → acumular dados → calcular estatísticas**

Pontos-chave:

* `on_symbol_tick()` entrega ticks brutos de mercado (bid/ask), não métricas derivadas
* cada tick é um evento de mercado atômico
* o código do usuário é responsável por:
  * armazenar o histórico de ticks
  * calcular valores derivados (spread, médias, mín/máx)
  * determinar o tempo de vida do stream
  * pós-processar os dados acumulados

A API atua puramente como fonte de dados, enquanto toda a análise, agregação e interpretação permanecem inteiramente no lado do usuário.
