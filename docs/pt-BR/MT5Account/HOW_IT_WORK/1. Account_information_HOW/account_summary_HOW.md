## account_summary — Como funciona

---

## 📌 Visão geral

Este exemplo demonstra como recuperar um **resumo da conta de trading** usando o método assíncrono de baixo nível `account_summary()`.

Diferente dos métodos `account_info_*`, que retornam um valor específico, `account_summary()` é usado quando você precisa de **vários parâmetros relacionados da conta de uma só vez**.

O método executa **uma solicitação** e retorna um objeto com os dados de estado da conta já coletados.

---

## Assinatura do método

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* O método é assíncrono e deve ser chamado com `await`
* Os parâmetros `deadline` e `cancellation_event` controlam o tempo de execução
* O método não aceita `property_id` porque retorna **um conjunto de valores**, não um único campo

---

## 🧩 Exemplo de código — Avaliando o risco de trading

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Calcula os fatores de risco
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Pontuação de risco
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Verifica as perdas atuais
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Avaliação de risco: {risk}")
    print(f"  Alavancagem: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Patrimônio líquido: ${equity:.2f}")

    return risk
```

Neste exemplo, `account_summary()` é usado para recuperar o estado atual da conta e, em seguida, avaliar o nível de risco de trading.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Recuperando os dados do resumo da conta

```python
summary = await account.account_summary()
```

Nesta etapa, uma chamada assíncrona é executada.

* O método solicita todo o estado da conta
* O resultado é um objeto `summary`
* Nenhuma chamada repetida à API é necessária para ler campos individuais

Após esta linha, todos os dados necessários já estão disponíveis localmente.

---

### 2️⃣ Extraindo valores do resumo

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Nenhuma comunicação com o servidor ocorre aqui.

* `summary` é um objeto comum do Python
* Os valores são acessíveis como atributos
* A leitura de campos é uma operação local

Cada linha simplesmente extrai o parâmetro necessário do snapshot do estado da conta já recuperado.

---

### 3️⃣ Avaliação inicial de risco pela alavancagem

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Começa a lógica da aplicação para a avaliação de risco.

* Apenas o valor da alavancagem é usado
* Os valores de limite são definidos
* Um nível de risco base é selecionado

Esses limites fazem parte da lógica do usuário e não estão relacionados ao funcionamento da API.

---

### 4️⃣ Verificação adicional de perdas atuais

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

Uma segunda verificação complementa a avaliação inicial.

* O patrimônio líquido atual é comparado com o saldo
* Se as perdas excederem o limite especificado, o risco é elevado

Uma comparação aritmética comum é usada aqui, sem regras especiais.

---

### 5️⃣ Saída e retorno do resultado

```python
print(f"Avaliação de risco: {risk}")
...
return risk
```

No final da função:

* A avaliação final de risco é impressa
* Um valor de string do nível de risco é retornado

O que fazer com esse resultado em seguida fica a cargo do código chamador.

---

## Resumo

Neste exemplo, `account_summary()` é usado como uma fonte de um **snapshot do estado da conta**.

Uma chamada à API retorna um conjunto de parâmetros relacionados, após o que toda a lógica de análise e tomada de decisão é executada localmente, sem solicitações adicionais ao servidor.
