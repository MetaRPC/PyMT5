## symbol_info_double — Como funciona

---

## 📌 Visão geral

Este exemplo demonstra como obter uma **propriedade numérica de um símbolo de trading** usando o método assíncrono de baixo nível `symbol_info_double()`.

O método é usado para ler parâmetros do símbolo que são representados no MetaTrader como números de ponto flutuante: swaps, spreads, passo de preço, distâncias mínimas e outras características de trading.

Cada chamada do método solicita **uma propriedade numérica específica de um símbolo**.

---

## Assinatura do método

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* O método é assíncrono e deve ser chamado com `await`
* `symbol` — nome do símbolo de trading (por exemplo, `"GBPUSD"`)
* `property` especifica **qual propriedade numérica do símbolo** obter
* `deadline` e `cancellation_event` controlam o tempo de execução
* O método retorna um objeto com o valor da propriedade numérica

---

## 🧩 Exemplo de código — Obtendo as taxas de swap de um símbolo

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Obter o swap long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Obter o swap short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap para {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

Neste exemplo, `symbol_info_double()` é usado para obter os valores de swap para posições long e short de um símbolo.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Solicitando a propriedade numérica do símbolo

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

Nesta etapa, uma chamada assíncrona é executada.

* O nome do símbolo é passado ao método
* O segundo argumento especifica o tipo de propriedade numérica
* Uma solicitação ao terminal é executada

O resultado é um objeto de resposta contendo o valor da propriedade.

---

### 2️⃣ Chamada repetida para outra propriedade

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

O método é chamado novamente, mas com um valor de `property` diferente.

Importante:

* Cada chamada solicita **exatamente uma propriedade**
* Os valores não são armazenados em cache
* Cada parâmetro é obtido com uma solicitação separada

---

### 3️⃣ Extraindo o valor numérico

```python
long_swap_data.value
short_swap_data.value
```

O objeto retornado contém um campo `value`.

* Este campo armazena o valor da propriedade numérica
* O tipo do valor é `float`

Depois de extrair `.value`, você pode trabalhar com o número como um valor Python comum.

---

### 4️⃣ Usando os dados obtidos

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Os valores obtidos são combinados em um dicionário.

Isso é feito exclusivamente por conveniência do código chamador — o método `symbol_info_double()`:

* Não combina propriedades
* Não interpreta valores
* Não sabe como eles serão usados

---

## Resumo

Neste exemplo, `symbol_info_double()` é usado como fonte de parâmetros numéricos de um símbolo de trading.

O método é chamado tantas vezes quantas forem as propriedades a obter, e toda a lógica de processamento e combinação de dados é realizada do lado do usuário.
