## order_calc_margin — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método de baixo nível `order_calc_margin()` para **estimar um tamanho de posição aceitável com base no risco especificado**.

Importante: neste exemplo **nenhuma operação de trading é realizada**. O método é usado exclusivamente para cálculo — como uma calculadora, não como uma ação.

A tarefa principal do exemplo:

> entender qual volume de posição pode ser aberto sem exceder o risco especificado da conta.

---

## Assinatura do método

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Pontos-chave:

* o método é assíncrono
* não abre trades
* não reserva fundos
* não altera o estado da conta
* retorna apenas o valor de margem calculado

---

## 🧩 Exemplo de código — Dimensionamento de posição por risco

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Calcula o tamanho da posição com base no percentual de risco"""

    # Obter informações do resumo da conta
    summary = await account.account_summary()

    # Risco máximo aceitável em dinheiro
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Dimensionamento de posição por risco para {symbol}:")
    print(f"  Saldo da conta: ${summary.account_balance:,.2f}")
    print(f"  Risco: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Verificar vários volumes possíveis
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margem':<15} {'% do Saldo':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # preço calculado
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Explicação detalhada

---

### 1️⃣ Obtendo o saldo da conta

```python
summary = await account.account_summary()
```

Nesta etapa:

* o saldo atual da conta é obtido
* ele é usado como base para o cálculo de risco

Estes são dados de origem, não relacionados a trading.

---

### 2️⃣ Convertendo o risco de percentual para dinheiro

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Exemplo:

* saldo = $10.000
* risco = 2%
* risco aceitável = $200

Esta é **lógica de negócio puramente do usuário**, não faz parte da API.

---

### 3️⃣ Formando o trade hipotético

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Importante entender:

* o trade **não é aberto**
* os parâmetros são usados apenas para cálculo
* `open_price` pode ser um valor convencional

A solicitação descreve uma operação *planejada*, não uma operação real.

---

### 4️⃣ Calculando a margem necessária

```python
result = await account.order_calc_margin(request)
```

Nesta etapa:

* o servidor calcula a margem
* as configurações da conta, o símbolo e o tipo de ordem são levados em conta
* um único número é retornado — `result.margin`

Nenhum estado da conta é alterado no processo.

---

### 5️⃣ Comparando com o risco aceitável

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Aqui o código do usuário:

* compara a margem calculada com o risco aceitável
* decide se esse volume é aceitável

A API não participa desta etapa.

---

## O papel do método de baixo nível

Fronteira clara de responsabilidade:

**`order_calc_margin()`**:

* realiza o cálculo de margem no lado do servidor
* não abre nada
* não afeta a conta

**Código do usuário**:

* define o risco
* seleciona os volumes
* interpreta o resultado
* toma decisões de trading

---

## Resumo

Este exemplo ilustra um padrão seguro e correto:

> **planejar o trade → calcular a margem → avaliar o risco → tomar a decisão**

O método `order_calc_margin()` é destinado exatamente à etapa de planejamento e deve ser usado **antes de abrir um trade**, não depois.

Ele permite tomar decisões informadas sem arriscar o estado da conta.
