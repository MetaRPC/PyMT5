## symbol_info_margin_rate — Como funciona

---

## 📌 Visão geral

Este exemplo demonstra como obter os **requisitos de margem de um símbolo de trading** dependendo da direção da operação usando o método assíncrono de baixo nível `symbol_info_margin_rate()`.

Ao contrário dos parâmetros do símbolo que não dependem da direção (digits, spread, swap, etc.), os requisitos de margem podem **diferir entre BUY e SELL**.

O método é usado quando você precisa entender:

* Quanta margem é necessária para abrir uma posição
* Se as condições são as mesmas para compra e venda
* Como o tipo de conta ou o instrumento afeta os cálculos de margem

---

## Assinatura do método

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* O método é assíncrono e deve ser chamado com `await`
* `symbol` — nome do símbolo de trading (por exemplo, `"XAUUSD"`)
* `order_type` especifica a direção da operação (`BUY`, `SELL`, etc.)
* `deadline` e `cancellation_event` controlam o tempo de execução
* O método retorna um objeto com os coeficientes de margem

---

## 🧩 Exemplo de código — Comparando a margem para BUY e SELL

```python
# Obter as margin rates de BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Obter as margin rates de SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD Margin Rates:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Mesmas margin rates para ambas as direções (conta hedge)")
else:
    print("  Margin rates diferentes (verifique o tipo de conta)")
```

Neste exemplo, o método é chamado duas vezes para o mesmo símbolo, mas com direções de operação diferentes.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Solicitando os parâmetros de margem para BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

Nesta etapa:

* Uma chamada assíncrona é executada
* O nome do símbolo e o order type BUY são passados ao terminal
* Um objeto com os parâmetros de margem para compra é retornado

O objeto retornado contém os coeficientes que o terminal usa ao calcular a margem para uma posição BUY.

---

### 2️⃣ Solicitando os parâmetros de margem para SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

O método é chamado novamente:

* Mesmo símbolo
* Mesmo método
* Direção de operação diferente

O resultado é um segundo objeto com os parâmetros de margem — agora para uma posição SELL.

Cada chamada:

* É independente
* É executada com uma solicitação separada
* Retorna dados apenas para a direção especificada

---

### 3️⃣ Trabalhando com os dados obtidos

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Ambos os objetos (`buy_rates` e `sell_rates`) contêm os mesmos campos:

* `initial_margin_rate` — coeficiente de margem inicial
* `maintenance_margin_rate` — coeficiente de margem de manutenção

Estes são valores numéricos que podem ser:

* Comparados
* Registrados em log
* Usados em seus próprios cálculos

---

### 4️⃣ Comparando os requisitos de margem

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

A lógica da aplicação começa aqui.

No exemplo, a **margem inicial** para BUY e SELL é comparada:

* Se os valores forem iguais — as condições de margem são simétricas
* Se forem diferentes — os requisitos dependem da direção da operação

Essa comparação não faz parte da API — é uma decisão do código do usuário.

---

### 5️⃣ Interpretando os resultados

```python
print("Mesmas margin rates para ambas as direções (conta hedge)")
```

Quando os valores coincidem, geralmente você pode concluir que:

* A conta opera em modo hedge
* Os requisitos de margem são os mesmos para BUY e SELL

---

```python
print("Margin rates diferentes (verifique o tipo de conta)")
```

Se os valores diferem:

* A margem depende da direção da posição
* Isso pode estar relacionado ao tipo de conta ou ao instrumento

O código não faz suposições, apenas registra o fato da diferença.

---

## Resumo

Neste exemplo, `symbol_info_margin_rate()` é usado para obter e comparar os requisitos de margem de um símbolo em diferentes direções de operação.

O método retorna os coeficientes de margem para o símbolo e order type especificados, e toda a lógica de análise e interpretação permanece do lado do código chamador.
