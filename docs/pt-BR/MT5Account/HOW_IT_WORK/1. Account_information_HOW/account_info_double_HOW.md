## account_info_double — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como recuperar **uma propriedade numérica específica da conta** usando o método assíncrono de baixo nível `account_info_double()`.

O método foi projetado para solicitar **exatamente um valor da conta** armazenado como número de ponto flutuante (por exemplo, saldo, patrimônio líquido, nível de margem).

Ele executa **uma solicitação** e retorna **um valor do tipo `float`**.

O método não realiza agregação, validação nem lógica de trading.

Em termos simples:

> O método apenas solicita *"me dê esta propriedade numérica da conta"*
> e retorna o resultado como um `float` comum do Python.

---

## Assinatura do método

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Pontos-chave:**

* O método é **assíncrono** e deve ser chamado com `await`.
* `property_id` especifica **qual propriedade da conta** solicitar.
* `deadline` e `cancellation_event` controlam o **tempo de execução da chamada**.
* O valor de retorno é um **`float` comum do Python**.

---

## 🧩 Exemplo de código — Verificando o nível de margem antes de operar

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Nível de margem: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"O nível de margem {margin_level:.2f}% está abaixo do mínimo {min_level:.2f}%"
        )

    return True
```

Neste exemplo, `account_info_double()` é usado como um **bloco de construção** para uma verificação de segurança simples antes de abrir operações.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Chamada do método

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Esta linha executa **uma solicitação** de uma única propriedade numérica da conta.

* `ACCOUNT_MARGIN_LEVEL` especifica **qual valor recuperar**
* o método aguarda assincronamente a resposta do terminal
* em caso de execução bem-sucedida, um `float` é retornado

Nesta etapa:

* nenhuma validação é realizada
* nenhuma interpretação de valor ocorre
* o número é retornado exatamente como fornecido pelo terminal

---

### 2️⃣ Trabalhando com o valor de retorno

```python
print(f"Nível de margem: {margin_level:.2f}%")
```

O valor de retorno é um **número comum do Python**.

* sem objetos protobuf
* sem estruturas aninhadas
* sem necessidade de parsing adicional de dados

O valor pode ser usado imediatamente em cálculos, logs ou condições.

---

### 3️⃣ Aplicando lógica de negócio

```python
if margin_level < min_level:
    raise ValueError(...)
```

Depois de receber o valor numérico, começa a **lógica comum da aplicação do usuário**.

Neste exemplo:

* `margin_level` é o valor retornado por `account_info_double()`
* `min_level` é um limite definido pela lógica da estratégia ou pela gestão de risco

O código simplesmente compara dois números e toma uma decisão:

* se o nível de margem estiver abaixo do aceitável — a execução é interrompida
* se a condição for atendida — a função é concluída com sucesso

É importante entender o limite de responsabilidade:

* `account_info_double()` **apenas retorna um número**
* comparação, interpretação e reação ao valor **não fazem parte da API**

É exatamente assim que os métodos de baixo nível devem ser usados — como uma fonte de dados sobre a qual sua própria lógica de estratégia é construída.

---

## O que este método faz

* Solicita **uma propriedade numérica da conta**
* Executa **uma chamada assíncrona**
* Retorna **um valor do tipo `float`**

Casos de uso típicos:

* verificação de saldo
* monitoramento do patrimônio líquido
* controle de margem e margem livre
* condições de gestão de risco


---

## Resumo

* `account_info_double()` é um **getter de baixo nível** para propriedades numéricas da conta.
* Ele recupera **exatamente uma propriedade** por chamada.
* O método retorna um **`float` limpo do Python**, pronto para uso.
* Toda a lógica de tomada de decisão permanece do lado do código chamador.
