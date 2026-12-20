# Propriedade Balance (`balance`)

> **Propriedade assíncrona:** Sintaxe alternativa para `get_balance()`.

**Informações da API:**

* **Propriedade:** `await sugar.balance`
* **Retorna:** Saldo atual como `float`
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura da propriedade

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| *Nenhuma* | - | Nenhum parâmetro necessário |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `balance` | `float` | Saldo atual da conta |

---

## 🏛️ Fundamentos

* **O que é:** Sintaxe de propriedade Python para obter o saldo.
* **Por que usar:** Sintaxe mais limpa e mais Pythônica que `get_balance()`.
* **Diferença:** `await sugar.balance` vs `await sugar.get_balance()` - ambos são idênticos.

---

## ⚡ Nos bastidores

```
await sugar.balance
    ↓ chama internamente
sugar.get_balance()
    ↓ chama
MT5Service.get_account_summary()
    ↓ chama
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**O que acontece:**

1. **Propriedade:** Encaminha para o método `get_balance()`
2. **Mesma cadeia:** Idêntica a chamar `get_balance()` diretamente

**Arquivos relacionados:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Quando usar

**Sintaxe mais limpa** - Quando você prefere o estilo de propriedade

**Acesso rápido** - Código mais curto para verificar o saldo

**Código Pythônico** - Sintaxe Python mais natural

---

## 🔗 Exemplos de uso

### 1) Sintaxe de propriedade vs método

```python
# Usando propriedade (mais limpa)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Usando método (tradicional)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# Ambos são IDÊNTICOS
```

---

### 2) Uso em expressões

```python
# A sintaxe de propriedade parece mais limpa
if await sugar.balance < 1000:
    print("Saldo baixo")

# vs sintaxe de método
if await sugar.get_balance() < 1000:
    print("Saldo baixo")
```

---

### 3) Várias propriedades juntas

```python
# Muito limpo com propriedades
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo: ${balance:.2f}")
print(f"Patrimônio líquido:  ${equity:.2f}")
print(f"Lucro:  ${profit:+.2f}")
```

---

## Propriedades relacionadas

**Outras propriedades assíncronas:**

* `equity` - Patrimônio líquido atual
* `margin` - Margem usada
* `free_margin` - Margem livre
* `margin_level` - Nível de margem %
* `profit` - Lucro/prejuízo flutuante

**Métodos equivalentes:**

* `get_balance()` - Mesmo resultado, sintaxe diferente
* `get_account_info()` - Obtém todos os dados da conta de uma vez

---

## Armadilhas comuns

### 1) Esquecer o await

```python
# ERRADO - await ausente
balance = sugar.balance  # Retorna uma coroutine!

# CORRETO - sempre use await em propriedades
balance = await sugar.balance
```

### 2) Tentar definir a propriedade

```python
# ERRADO - as propriedades são somente leitura
sugar.balance = 10000  # Não permitido!

# As propriedades servem apenas para LEITURA
balance = await sugar.balance  # Correto
```

---

## Dicas profissionais

1. **Escolha seu estilo** - Propriedades vs métodos - ambos funcionam de forma idêntica

2. **Ainda é assíncrono** - É preciso usar await em propriedades, assim como em métodos

3. **Somente leitura** - Não é possível definir valores via propriedades

4. **Suporte da IDE** - As propriedades aparecem no autocompletar

5. **Use get_account_info()** - Mais eficiente para vários valores

---

## 📚 Veja também

- [get_balance](get_balance.md) - Acesso ao saldo no estilo de método
- [get_equity](get_equity.md) - Obtém o patrimônio líquido (saldo + P/L flutuante)
