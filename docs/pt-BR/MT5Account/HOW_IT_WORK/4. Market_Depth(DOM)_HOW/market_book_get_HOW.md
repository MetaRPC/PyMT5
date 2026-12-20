## market_book_get — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `market_book_get()` para obter **o snapshot atual da Depth of Market (DOM)** e realizar **cálculos de liquidez personalizados** pelos lados BUY e SELL.

Neste cenário, o DOM é usado como fonte do estado instantâneo do mercado, enquanto toda a análise e interpretação são realizadas no lado do cliente.

---

## Assinatura do método

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* o método é assíncrono e chamado com `await`
* retorna **o snapshot atual do DOM**, não um stream de atualizações
* não agrega nem analisa os dados
* pressupõe que a assinatura do DOM já está aberta

---

## 🧩 Exemplo de código — Calculando a liquidez total

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. Abre o DOM
        await account.market_book_add(symbol)

        # 2. Obtém o snapshot atual do DOM
        dom_data = await account.market_book_get(symbol)

        # 3. Calcula o volume total por lado
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Total de níveis do DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Volume do lado BUY: {buy_volume:.2f} lots")
        print(f"  Volume do lado SELL: {sell_volume:.2f} lots")
        print(f"  Volume total: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Forte liquidez do lado BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Forte liquidez do lado SELL")
            else:
                print("  [SIGNAL] Liquidez equilibrada")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Este exemplo demonstra um cálculo completo de liquidez em nível de usuário baseado nos dados do DOM.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Abrindo o DOM

```python
await account.market_book_add(symbol)
```

Nesta etapa:

* o terminal começa a manter o order book do símbolo
* sem esta chamada, `market_book_get` pode retornar dados vazios

---

### 2️⃣ Obtendo o snapshot do DOM

```python
dom_data = await account.market_book_get(symbol)
```

O método retorna:

* uma lista de níveis de ordens `mql_book_infos`
* cada elemento representa um nível do order book

Isto é **um snapshot instantâneo**, não um stream.

---

### 3️⃣ Separando as ordens por lados

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

O tipo de ordem determina o lado do mercado:

* SELL — ofertas de liquidez
* BUY — demanda de liquidez

A interpretação do tipo é realizada pelo usuário.

---

### 4️⃣ Agregação de volume

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

Nesta etapa:

* os volumes são somados por lados
* a API não realiza agregação

---

### 5️⃣ Análise em nível de usuário

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Os valores de limite:

* são escolhidos pelo usuário
* não têm valores fixos na API

---

## O papel do método de baixo nível

Limite claro de responsabilidade:

**`market_book_get()`**:

* retorna o estado atual do order book
* não armazena histórico
* não calcula liquidez
* não gera sinais

**Código do usuário**:

* agrega os volumes
* calcula os percentuais
* interpreta o equilíbrio entre oferta e demanda

---

## Resumo

Este exemplo ilustra o padrão de análise de DOM:

> **obter o snapshot do order book → agregar os níveis → avaliar a liquidez → tirar conclusões**

O método `market_book_get()` fornece os dados brutos do DOM, enquanto toda a análise e os sinais são formados completamente do lado do usuário.
