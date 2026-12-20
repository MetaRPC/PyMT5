## symbol_info_integer — Como funciona

---

## 📌 Visão geral

Este exemplo demonstra como obter **propriedades inteiras de um símbolo de trading** usando o método assíncrono de baixo nível `symbol_info_integer()`.

O método é usado para ler parâmetros do símbolo que são representados no MetaTrader como inteiros: número de casas decimais, spread, modos de trading e outras características numéricas.

Cada chamada do método solicita **uma propriedade inteira específica de um símbolo**.

---

## Assinatura do método

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* O método é assíncrono e deve ser chamado com `await`
* `symbol` — nome do símbolo de trading (por exemplo, `"EURUSD"`)
* `property` especifica **qual propriedade inteira do símbolo** obter
* `deadline` e `cancellation_event` controlam o tempo de execução
* O método retorna um objeto com o valor da propriedade inteira

---

## 🧩 Exemplo de código — Obtendo digits e spread

```python
# Obter digits (casas decimais)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Obter spread em points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

Neste exemplo, `symbol_info_integer()` é usado para obter parâmetros que afetam diretamente os cálculos de preço e as condições de trading do símbolo.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Solicitando o número de casas decimais

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

Nesta etapa, uma chamada assíncrona é executada.

* O nome do símbolo é passado ao método
* O segundo argumento especifica o tipo de propriedade inteira (`SYMBOL_DIGITS`)
* O terminal retorna um objeto de resposta com o resultado

O valor numérico em si está localizado no campo `result.value`.

---

### 2️⃣ Usando o valor obtido

```python
print(f"Digits: {result.value}")
```

* `result.value` — número de casas decimais
* Tipo do valor — `int`
* O valor pode ser usado diretamente em cálculos de preço

Nenhuma chamada adicional à API ocorre nesta etapa.

---

### 3️⃣ Solicitando o spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

O método é chamado novamente para o mesmo símbolo, mas com uma propriedade diferente.

Importante:

* Cada chamada obtém **exatamente uma propriedade**
* Os valores não são armazenados em cache automaticamente
* Cada propriedade é solicitada com uma chamada separada

---

### 4️⃣ Trabalhando com o valor do spread

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread em points
* O valor é um inteiro
* Usado diretamente, sem conversões

---

## Resumo

Neste exemplo, `symbol_info_integer()` é usado como fonte de parâmetros inteiros de um símbolo de trading.

O método é chamado separadamente para cada propriedade necessária, e toda a lógica de uso dos valores obtidos permanece do lado do código chamador.
