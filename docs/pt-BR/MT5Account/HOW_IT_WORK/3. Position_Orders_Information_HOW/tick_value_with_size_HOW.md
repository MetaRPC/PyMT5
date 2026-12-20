## tick_value_with_size — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `tick_value_with_size()` para obter **o tick value e o tick size de um instrumento** e usar esses dados para **calcular a distância aceitável de Stop Loss** para uma perda máxima determinada.

O método é usado como fonte de parâmetros de mercado do instrumento, enquanto todos os cálculos de risco são realizados do lado do código do usuário.

---

## Assinatura do método

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* o método é assíncrono e chamado com `await`
* aceita uma lista de symbols (mesmo que apenas um seja necessário)
* retorna os parâmetros de tick value e tick size
* não realiza quaisquer cálculos de risco ou de SL

---

## 🧩 Exemplo de código — Calculando a distância do Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calcula a distância máxima de SL para uma perda máxima determinada"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calcula os pips permitidos
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nCálculo do Stop Loss para {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Perda máxima: ${max_loss:.2f}")
    print(f"  Lucro por pip: ${profit_per_pip:.2f}")
    print(f"  Distância máxima de SL: {max_pips:.1f} pips")

    return max_pips
```

Este exemplo demonstra um cálculo completo, em nível de usuário, dos parâmetros de Stop Loss com base em dados de mercado.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Obtendo os parâmetros de tick do instrumento

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

Nesta etapa:

* uma única solicitação assíncrona é realizada
* o servidor retorna os parâmetros do instrumento
* os dados chegam como uma lista `symbol_tick_size_infos`

O método não sabe como esses valores serão usados.

---

### 2️⃣ Verificando a disponibilidade dos dados do symbol

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")
```

Esta é uma proteção em nível de usuário:

* verifica se o servidor retornou dados
* interrompe o cálculo se os dados estiverem ausentes

---

### 3️⃣ Extraindo os dados do symbol

```python
info = data.symbol_tick_size_infos[0]
```

Cada elemento contém:

* `TradeTickValue` — valor de um tick
* o tick size e os parâmetros do contrato

O usuário escolhe quais campos usar.

---

### 4️⃣ Calculando o valor do pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

A lógica de negócio começa aqui:

* o tick value é escalonado
* o volume da posição em lots é considerado
* uma suposição sobre o tamanho do pip é usada

A API não realiza esse cálculo.

---

### 5️⃣ Calculando a distância aceitável de Stop Loss

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Nesta etapa:

* a perda máxima aceitável é convertida em pips
* uma proteção contra a divisão por zero é adicionada

Esta é inteiramente uma decisão em nível de usuário.

---

### 6️⃣ Saída e retorno do resultado

```python
return max_pips
```

A função retorna um valor já interpretado, pronto para uso em decisões de trading.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`tick_value_with_size()`**:

* retorna os parâmetros de tick value e size
* não conhece o volume da posição
* não conhece o risco aceitável
* não calcula o Stop Loss

**Código do usuário**:

* define o volume e o risco
* realiza todos os cálculos
* toma as decisões de trading

---

## Resumo

Este exemplo ilustra um padrão básico de risco:

> **obter parâmetros de mercado → calcular risco → determinar níveis de trading**

O método `tick_value_with_size()` fornece os dados de origem, enquanto toda a lógica de gestão de risco é implementada do lado do usuário.
