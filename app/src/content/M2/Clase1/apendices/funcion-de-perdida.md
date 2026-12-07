# Apéndice B: ¿De dónde sale la Función de Pérdida y por qué?

> **Volver a:** [Sesión 1A · Paso 3: Cálculo de la Pérdida](../sesion-1a-teoria.md) · [Referencias (CS229 GLMs)](../referencias.md)

Cuando empezamos a estudiar Machine Learning, es común que nos presenten fórmulas como **MSE** o **Binary Cross-Entropy** como si hubieran caído del cielo. Hagamos algo mucho mejor: **deduzcamos de dónde salen** para que usted nunca más tenga que memorizarlas.

---

## 1. El principio unificador: Máxima Verosimilitud (MLE)

En lugar de preguntarnos *"¿qué fórmula invento para medir el error?"*, hagámonos una pregunta estadística mucho más profunda:

> **Dados los datos observados $(\textcolor{CornflowerBlue}{x_i}, \textcolor{Orchid}{y_i})$, ¿qué parámetros $\textcolor{SeaGreen}{\theta}$ hacen que nuestros datos sean lo más probables posible?**

Si asumimos que los $N$ ejemplos son independientes, la probabilidad conjunta (*Likelihood*) de observar todos los datos bajo nuestro modelo es el producto:

$$
P(\mathcal{D} \mid \textcolor{SeaGreen}{\theta}) = \prod_{i=1}^{N} p(\textcolor{Orchid}{y_i} \mid \textcolor{CornflowerBlue}{x_i}; \textcolor{SeaGreen}{\theta})
$$

Aquí aplicamos **dos trucos matemáticos** que explican toda la forma de las funciones de pérdida modernas:

1. **Aplicamos el logaritmo ($\ln$):** Multiplicar millones de probabilidades menores que $1$ produce un número tan pequeño que se redondea a cero en el computador (*underflow*). El logaritmo es estrictamente creciente (no cambia dónde está el máximo) y **convierte productos en sumas**.
2. **Ponemos un signo menos ($-$):** En optimización preferimos *minimizar* una pérdida en vez de *maximizar* una verosimilitud. Maximizar $\ln P$ es exactamente igual a minimizar $-\ln P$.

Así nace la madre de casi todas las funciones de pérdida en Deep Learning: el **Negative Log-Likelihood (NLL)**:

<div class="math-card" markdown="1">
  <div class="math-card-title">Principio de Máxima Verosimilitud → Negative Log-Likelihood</div>

$$
\textcolor{Orchid}{\mathcal{L}}(\textcolor{SeaGreen}{\theta}) = -\sum_{i=1}^{N} \ln p(\textcolor{Orchid}{y_i} \mid \textcolor{CornflowerBlue}{x_i}; \textcolor{SeaGreen}{\theta})
$$

</div>

---

## 2. Caso 1: ¿De dónde sale el Error Cuadrático Medio (MSE)?

Supongamos que estamos haciendo **regresión** (predecir un número real, como un precio o una temperatura) y asumimos que el valor real $\textcolor{Orchid}{y}$ es nuestra predicción $\textcolor{CornflowerBlue}{\hat{y}}$ más un ruido **Gaussiano** con varianza constante $\sigma^2$:

$$
p(\textcolor{Orchid}{y} \mid \textcolor{CornflowerBlue}{x}; \textcolor{SeaGreen}{\theta}) = \frac{1}{\sqrt{2\pi\sigma^2}} \exp\!\left( -\frac{(\textcolor{Orchid}{y} - \textcolor{CornflowerBlue}{\hat{y}})^2}{2\sigma^2} \right)
$$

Tomemos el logaritmo negativo ($-\ln$):

$$
-\ln p(\textcolor{Orchid}{y} \mid \textcolor{CornflowerBlue}{x}; \textcolor{SeaGreen}{\theta}) = \underbrace{\frac{1}{2}\ln(2\pi\sigma^2)}_{\text{constante respecto a } \theta} + \frac{1}{2\sigma^2}(\textcolor{CornflowerBlue}{\hat{y}} - \textcolor{Orchid}{y})^2
$$

Como la constante no afecta el gradiente y $\frac{1}{\sigma^2}$ es solo un factor de escala, **minimizar el NLL bajo ruido Gaussiano es matemáticamente idéntico a minimizar el MSE**:

$$
\textcolor{Orchid}{\mathcal{L}_{\text{MSE}}} = \frac{1}{2}(\textcolor{CornflowerBlue}{\hat{y}} - \textcolor{Orchid}{y})^2
$$

*(El factor $\frac{1}{2}$ lo agregamos por comodidad algebraica para que, al derivar el exponente $2$, se cancele limpiamente.)*

---

## 3. Caso 2: ¿De dónde sale Binary Cross-Entropy (BCE)?

Ahora supongamos que queremos hacer **clasificación binaria**, donde $\textcolor{Orchid}{y} \in \{0, 1\}$. El modelo predice la probabilidad $\textcolor{CornflowerBlue}{\hat{y}} = P(\textcolor{Orchid}{y}=1 \mid \textcolor{CornflowerBlue}{x}) \in (0, 1)$. Esa es exactamente una distribución **Bernoulli**:

$$
p(\textcolor{Orchid}{y} \mid \textcolor{CornflowerBlue}{x}; \textcolor{SeaGreen}{\theta}) = \textcolor{CornflowerBlue}{\hat{y}}^{\textcolor{Orchid}{y}} \cdot (1 - \textcolor{CornflowerBlue}{\hat{y}})^{1 - \textcolor{Orchid}{y}}
$$

Miremos qué pasa cuando aplicamos $-\ln$:

<div class="math-card" markdown="1">
  <div class="math-card-title">Binary Cross-Entropy (NLL de Bernoulli)</div>

$$
\textcolor{Orchid}{\mathcal{L}_{\text{BCE}}} = -\Big[\textcolor{Orchid}{y}\ln(\textcolor{CornflowerBlue}{\hat{y}}) + (1 - \textcolor{Orchid}{y})\ln(1 - \textcolor{CornflowerBlue}{\hat{y}})\Big]
$$

</div>

- Si el dato real es $\textcolor{Orchid}{y} = 1$, solo sobrevive $-\ln(\textcolor{CornflowerBlue}{\hat{y}})$: si la red predice $\textcolor{CornflowerBlue}{\hat{y}} \approx 1$, el error es casi $0$; si predice $\textcolor{CornflowerBlue}{\hat{y}} \approx 0$ con mucha seguridad equivocada, $-\ln(0) \to +\infty$ la castiga con fuerza.
- Si generalizamos de $2$ clases a $K$ clases (distribución **Categórica**), el mismo procedimiento produce la **Cross-Entropy multiclase**: $\textcolor{Orchid}{\mathcal{L}_{\text{CE}}} = -\sum_{k=1}^{K} \textcolor{Orchid}{y_k} \ln(\textcolor{CornflowerBlue}{\hat{y}_k})$.

---

## 4. ¿Por qué no usar simplemente la "exactitud" (Accuracy) como pérdida?

Usted podría preguntarse: *"si al final me importa cuántos ejemplos clasifiqué bien, ¿por qué no optimizo directamente el porcentaje de aciertos?"*.

La respuesta está en el cálculo: la función de acierto/error es una **función escalón** (vale $0$ o $1$). Su derivada es **$0$ en casi todas partes** y no existe en los saltos. Si le entregáramos eso a *Backpropagation*, el gradiente sería cero y los pesos jamás sabrían hacia dónde moverse.

Por eso necesitamos funciones de pérdida **suaves y diferenciables** (como MSE y Cross-Entropy) que actúen como una rampa continua guiando al gradiente cuesta abajo.
