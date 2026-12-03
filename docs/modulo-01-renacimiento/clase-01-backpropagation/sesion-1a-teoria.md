# Sesión 1A: Fundamentos Matemáticos y Conceptuales

**Módulo 1 · Clase 1** | *De la crisis de 1969 al corazón matemático de Backpropagation*

<div class="color-legend" markdown="1">
  <span class="legend-pill" markdown="span"><span class="legend-dot dot-fwd"></span> Azul: Flujo Forward ($x, z, a, \hat{y}$)</span>
  <span class="legend-pill" markdown="span"><span class="legend-dot dot-prm"></span> Verde: Parámetros entrenables ($w, b, W$)</span>
  <span class="legend-pill" markdown="span"><span class="legend-dot dot-bwd"></span> Rojo/Rosa: Señales de error y gradientes ($\delta, \frac{\partial \mathcal{L}}{\partial w}$)</span>
  <span class="legend-pill" markdown="span"><span class="legend-dot dot-acc"></span> Morado: Función de pérdida y conceptos clave ($\mathcal{L}, y$)</span>
</div>

---

## 1. Arco Narrativo: Tres Décadas que Cambiaron la IA

Para entender *Backpropagation* como un investigador, primero hay que entender **el drama histórico** que lo hizo necesario. La historia de las redes neuronales no fue una línea recta: fue un choque entre la ingeniería empírica y la matemática pura.

```mermaid
flowchart LR
    Y1969["1969 · El Muro Lineal<br/>Minsky & Papert<br/>Perceptrón falla en XOR"] -->|"17 años de<br/>Invierno de la IA"| Y1986["1986 · El Renacimiento<br/>Rumelhart, Hinton & Williams<br/>Backpropagation en Nature"]
    Y1986 -->|"¿Chocarán las capas<br/>ocultas contra otro muro?"| Y1989["1989 · Validación Matemática<br/>George Cybenko<br/>Aproximación Universal"]
    Y1989 -->|"Límite práctico:<br/>profundidad vs. anchura"| YNOW["Hoy · Deep Learning<br/>Representaciones jerárquicas<br/>(doblar el espacio)"]
```

### 1.1. 1969 — El Muro del Perceptrón (Minsky y Papert)

Marvin Minsky y Seymour Papert demostraron rigurosamente que un **perceptrón simple** (sin capas ocultas) solo calcula un hiperplano lineal $\prm{w}^T \fwd{x} + \prm{b} = 0$. En consecuencia, es matemáticamente incapaz de separar funciones no lineales elementales como **XOR**. Este resultado congeló el financiamiento y detonó el primer *invierno de la IA*.

!!! tip "Pruébalo tú mismo antes de seguir"
    En el simulador inferior, intenta separar los puntos morados de los azules moviendo $\prm{w_1, w_2, b}$ con el Perceptrón de 1969. Luego cambia a **1986 · 1 Capa Oculta** y observa cómo el espacio se dobla para alcanzar 100%.

<div class="interactive-box">
  <div class="interactive-header">
    <span>INTERACTIVO 1 · El Muro de XOR (1969 vs. 1986)</span>
    <span>Mueve los deslizadores y compara</span>
  </div>
  <iframe class="interactive-frame" src="../interactivos/xor_muro.html" height="455" loading="lazy" title="Simulador interactivo del muro de XOR"></iframe>
</div>

### 1.2. 1986 — El Renacimiento Empírico (Rumelhart, Hinton y Williams)

Añadir capas ocultas resolvía XOR, pero abría un problema mucho más difícil: el **Problema de Asignación de Crédito** (*Credit Assignment Problem*). Si una red con neuronas internas se equivoca al final, *¿qué peso interno tiene la culpa y en qué dirección debemos ajustarlo?*

En 1986, Rumelhart, Hinton y Williams publicaron *Learning representations by back-propagating errors* en *Nature*, popularizando **Backpropagation**: una aplicación sistemática y eficiente de la regla de la cadena para propagar el error desde la salida hasta la primera capa.

### 1.3. 1989 — La Validación Matemática (Teorema de Aproximación Universal)

Aun con Backpropagation funcionando en la práctica, los matemáticos desconfiaban: *¿y si una red con capa oculta resuelve XOR, pero vuelve a estrellarse contra otra función más compleja en dimensiones altas?*

En 1989, **George Cybenko** (sin entrenar ninguna red, usando análisis funcional) demostró que una red neuronal con **una sola capa oculta** y activación sigmoidal es *densa* en el espacio de funciones continuas: puede aproximar cualquier función continua sobre un compacto con precisión arbitraria.

!!! warning "Tres aclaraciones críticas para no caer en mitos de clase"
    1. **1 capa oculta $\neq$ 1 capa de pesos:** El perceptrón de 1969 tiene **1 matriz de pesos** ($\prm{W_1}$) y no usa Backprop. La red de Cybenko tiene **2 matrices de pesos** ($\prm{W_1}$ y $\prm{W_2}$) y **sí requiere Backpropagation**.
    2. **Existencia $\neq$ Aprendizaje:** Cybenko probó que los pesos óptimos *existen*, no cómo encontrarlos ni que la optimización sea sencilla.
    3. **La mala interpretación de los 90:** Muchos citaron a Cybenko para argumentar que *"no hacen falta redes profundas"*. Hoy sabemos que una sola capa oculta puede requerir un número **exponencial** de neuronas para funciones complejas. Apilar capas permite construir representaciones jerárquicas doblando el espacio con exponencialmente menos parámetros: es la analogía de **doblar una hoja de papel varias veces antes de hacer un solo corte recto**.

---

## 2. Backpropagation al Detalle: Escalera en 4 Peldaños

En lugar de saltar directo a tensores multidimensionales, construiremos Backpropagation en **4 peldaños progresivos**. Si dominas la red de 1 neurona por capa, ya dominas el 95% del algoritmo real.

### Peldaño 1 — El *Forward Pass* en una Red

Imagina una red de **3 capas**, con **exactamente 1 neurona en cada capa**, activación sigmoide $\sigma(\cdot)$ y un solo dato de entrada $(\fwd{x}, \acc{y})$:

<div class="math-card" markdown="1" markdownm="1">
  <div class="math-card-title">Forward Pass · Propagación hacia adelante (1 neurona por capa)</div>

$$
\begin{aligned}
\text{Capa 1:} \qquad \fwd{z_1} &= \prm{w_1}\fwd{x} + \prm{b_1}, & \fwd{a_1} &= \sigma(\fwd{z_1}) \\
\text{Capa 2:} \qquad \fwd{z_2} &= \prm{w_2}\fwd{a_1} + \prm{b_2}, & \fwd{a_2} &= \sigma(\fwd{z_2}) \\
\text{Capa 3:} \qquad \fwd{z_3} &= \prm{w_3}\fwd{a_2} + \prm{b_3}, & \fwd{\hat{y}} &= \sigma(\fwd{z_3}) \\
\text{Pérdida:} \qquad \acc{\loss} &= \frac{1}{2}(\fwd{\hat{y}} - \acc{y})^2
\end{aligned}
$$

</div>

El *forward pass* no es más que una **composición de funciones encadenadas**: $\fwd{x} \to \fwd{z_1} \to \fwd{a_1} \to \fwd{z_2} \to \fwd{a_2} \to \fwd{z_3} \to \fwd{\hat{y}} \to \acc{\loss}$. Su único trabajo es emitir una predicción $\fwd{\hat{y}}$, medir cuánto nos equivocamos ($\acc{\loss}$) y **guardar en memoria las activaciones intermedias** ($\fwd{z_l, a_l}$) que necesitaremos al volver atrás.

---

### Peldaño 2 — El *Backward Pass*: La Regla de la Cadena como Efecto Dominó

Ahora viene la pregunta central: *si muevo ligeramente el peso $\prm{w_1}$ en la primera capa, ¿cuánto cambia el error final $\acc{\loss}$?* Esa sensibilidad es exactamente la derivada parcial $\bwd{\frac{\partial \loss}{\partial w_1}}$.

Si la expandimos por la regla de la cadena desde $\acc{\loss}$ hasta $\prm{w_1}$, obtenemos una cadena de derivadas locales:

<div class="math-card" markdown="1">
  <div class="math-card-title">Regla de la Cadena · Efecto Dominó desde la salida hasta w₁</div>

$$
\bwd{\frac{\partial \loss}{\partial w_1}} =
\underbrace{\bwd{\frac{\partial \loss}{\partial \hat{y}} \cdot \frac{\partial \hat{y}}{\partial z_3}}}_{\bwd{\delta_3}}
\cdot
\underbrace{\prm{w_3} \cdot \sigma'(\fwd{z_2})}_{\text{salto } 3 \to 2}
\cdot
\underbrace{\prm{w_2} \cdot \sigma'(\fwd{z_1})}_{\text{salto } 2 \to 1}
\cdot \fwd{x}
$$

</div>

Aquí está la genialidad computacional de Backpropagation: **no recalculamos esta cadena desde cero para cada peso**. Definimos la **señal de error local** de la capa $l$ como $\bwd{\delta_l \equiv \frac{\partial \loss}{\partial z_l}}$ y avanzamos **de derecha a izquierda reutilizando lo ya calculado** (programación dinámica):

<div class="math-card" markdown="1" >
  <div class="math-card-title">Recurrencia de Backpropagation (Escalar, 3 Capas)</div>

$$
\begin{aligned}
\text{Capa 3 (Salida):} \qquad & \bwd{\delta_3} = (\fwd{\hat{y}} - \acc{y}) \cdot \sigma'(\fwd{z_3}), \qquad & \bwd{\frac{\partial \loss}{\partial w_3}} &= \bwd{\delta_3} \cdot \fwd{a_2} \\[6pt]
\text{Capa 2 (Oculta):} \qquad & \bwd{\delta_2} = \bwd{\delta_3} \cdot \prm{w_3} \cdot \sigma'(\fwd{z_2}), \qquad & \bwd{\frac{\partial \loss}{\partial w_2}} &= \bwd{\delta_2} \cdot \fwd{a_1} \\[6pt]
\text{Capa 1 (Entrada):} \qquad & \bwd{\delta_1} = \bwd{\delta_2} \cdot \prm{w_2} \cdot \sigma'(\fwd{z_1}), \qquad & \bwd{\frac{\partial \loss}{\partial w_1}} &= \bwd{\delta_1} \cdot \fwd{x}
\end{aligned}
$$


</div>

Y para los sesgos (*biases*), como $\frac{\partial z_l}{\partial b_l} = 1$, el gradiente es simplemente $\bwd{\frac{\partial \loss}{\partial b_l}} = \bwd{\delta_l}$.

<div class="interactive-box">
  <div class="interactive-header">
    <span>INTERACTIVO 2 · Simulador Paso a Paso de Backpropagation (Red 1-1-1)</span>
    <span>Avanza paso a paso y ejecuta Descenso de Gradiente</span>
  </div>
  <iframe class="interactive-frame" src="../interactivos/backprop_111.html" height="475" loading="lazy" title="Simulador paso a paso de Backpropagation en red 1-1-1"></iframe>
</div>

---

### Peldaño 3 — Uso Iterativo y Gradiente Estocástico (SGD)

Calcular los gradientes una sola vez solo nos dice **en qué dirección crece el error**. Para que la red aprenda, repetimos iterativamente la regla de **Descenso de Gradiente**, dando un paso en dirección *opuesta* al gradiente con una tasa de aprendizaje $\eta > 0$:

<div class="math-card" markdown="1">
  <div class="math-card-title">Actualización Iterativa de Parámetros</div>

$$
\prm{w_l}^{(t+1)} = \prm{w_l}^{(t)} - \eta \, \bwd{\frac{\partial \loss}{\partial w_l}}
$$

</div>

#### ¿Por qué usamos Gradiente **Estocástico** (SGD)?

En la vida real no tenemos un solo ejemplo, sino un dataset con $N$ ejemplos (por ejemplo, $N = 1\,000\,000$ imágenes). La función de pérdida **real** es el promedio sobre todos los datos:

$$
\acc{\loss_{\text{real}}}(\prm{\theta}) = \frac{1}{N} \sum_{i=1}^{N} \acc{\loss_i}(\prm{\theta})
$$

Calcular $\nabla \acc{\loss_{\text{real}}}$ exacto obligaría a hacer un *forward* y un *backward* sobre el millón de imágenes **solo para dar un paso**.

En **Descenso de Gradiente Estocástico (SGD)** (y su versión práctica, *Mini-batch SGD*), en cada iteración tomamos una **muestra aleatoria** $B$ mucho más pequeña ($|B| \ll N$, por ejemplo 1 o 32 ejemplos) y calculamos su gradiente:

<div class="math-card" markdown="1">
  <div class="math-card-title">Estimador Estocástico del Gradiente</div>

$$
\bwd{\widehat{g}_B} = \frac{1}{|B|} \sum_{i \in B} \bwd{\nabla_{\theta} \loss_i(\prm{\theta})}
\qquad \text{donde} \qquad
\mathbb{E}\!\left[\bwd{\widehat{g}_B}\right] = \bwd{\nabla_{\theta} \loss_{\text{real}}(\prm{\theta})}
$$

</div>

!!! info "La intuición física: bajar una montaña con niebla"
    El gradiente estocástico **no es la función de error exacta**, sino una **aproximación ruidosa** tomada a partir de una muestra. Es como bajar una montaña en la niebla con una brújula que tiembla un poco: cada paso individual puede desviarse ligeramente, pero **en promedio apunta cuesta abajo**, cuesta una fracción mínima de cómputo y ese pequeño ruido incluso ayuda a escapar de puntos de silla (*saddle points*).

<div class="interactive-box">
  <div class="interactive-header">
    <span>INTERACTIVO 3 · Batch GD vs. SGD en el Paisaje de Pérdida</span>
    <span>Ajusta η y el ruido estocástico</span>
  </div>
  <iframe class="interactive-frame" src="../interactivos/sgd_paisaje.html" height="430" loading="lazy" title="Comparación visual entre Batch GD y SGD"></iframe>
</div>

---

### Peldaño 4 — Generalización a **N#** Neuronas en las 3 Capas (Forma Matricial)

Cuando pasamos de 1 neurona por capa a una red real con $n_0, n_1, n_2, n_3$ neuronas por capa, **la lógica matemática no cambia en absoluto**. Simplemente empaquetamos todos los escalares en vectores y matrices:

<div class="figure-card"  markdown="1" >
  <img src="../assets/escalar_vs_matricial.svg" alt="Comparación entre red escalar 1-1-1 y generalización matricial de N neuronas por capa" />
  <div class="figure-caption"  markdown="span" >
    <strong>Figura 1:</strong> La transición de la red "tubo" (izquierda) a capas densas de $N$ neuronas (derecha) conserva exactamente las mismas 3 ecuaciones estructurales. El producto escalar se convierte en multiplicación matricial y la derivada local pasa a multiplicarse elemento a elemento ($\odot$, producto de Hadamard).
  </div>
</div>

Compara las ecuaciones lado a lado en las siguientes pestañas:

=== "Forma Matricial (N neuronas / capa)"

    $$
    \begin{aligned}
    \text{Forward:} \qquad & \fwd{\mathbf{z}^{(l)}} = \prm{\mathbf{W}^{(l)}} \fwd{\mathbf{a}^{(l-1)}} + \prm{\mathbf{b}^{(l)}}, \qquad \fwd{\mathbf{a}^{(l)}} = \sigma\!\left(\fwd{\mathbf{z}^{(l)}}\right) \\[6pt]
    \text{Error local:} \qquad & \bwd{\boldsymbol{\delta}^{(l)}} = \left( \left(\prm{\mathbf{W}^{(l+1)}}\right)^T \bwd{\boldsymbol{\delta}^{(l+1)}} \right) \odot \sigma'\!\left(\fwd{\mathbf{z}^{(l)}}\right) \\[6pt]
    \text{Gradientes:} \qquad & \bwd{\frac{\partial \loss}{\partial \mathbf{W}^{(l)}}} = \bwd{\boldsymbol{\delta}^{(l)}} \left(\fwd{\mathbf{a}^{(l-1)}}\right)^T, \qquad \bwd{\frac{\partial \loss}{\partial \mathbf{b}^{(l)}}} = \bwd{\boldsymbol{\delta}^{(l)}}
    \end{aligned}
    $$

=== "Forma Escalar (1 neurona / capa)"

    $$
    \begin{aligned}
    \text{Forward:} \qquad & \fwd{z_l} = \prm{w_l} \fwd{a_{l-1}} + \prm{b_l}, \qquad \fwd{a_l} = \sigma(\fwd{z_l}) \\[6pt]
    \text{Error local:} \qquad & \bwd{\delta_l} = \prm{w_{l+1}} \, \bwd{\delta_{l+1}} \cdot \sigma'(\fwd{z_l}) \\[6pt]
    \text{Gradientes:} \qquad & \bwd{\frac{\partial \loss}{\partial w_l}} = \bwd{\delta_l} \, \fwd{a_{l-1}}, \qquad \bwd{\frac{\partial \loss}{\partial b_l}} = \bwd{\delta_l}
    \end{aligned}
    $$

#### Verificación de Dimensiones (El truco infalible del investigador)

Si alguna vez dudas de dónde va una transpuesta ($^T$) en Backpropagation, **revisa las dimensiones**: el gradiente de cualquier matriz **siempre** tiene exactamente la misma forma que la matriz original.

| Símbolo | Significado | Dimensión |
| :---: | :--- | :---: |
| $\fwd{\mathbf{a}^{(l-1)}}$ | Activaciones de la capa anterior | $(n_{l-1} \times 1)$ |
| $\prm{\mathbf{W}^{(l)}}$ | Matriz de pesos de la capa $l$ | $(n_l \times n_{l-1})$ |
| $\fwd{\mathbf{z}^{(l)}}, \bwd{\boldsymbol{\delta}^{(l)}}$ | Pre-activación y señal de error en capa $l$ | $(n_l \times 1)$ |
| $\bwd{\frac{\partial \loss}{\partial \mathbf{W}^{(l)}}} = \bwd{\boldsymbol{\delta}^{(l)}} (\fwd{\mathbf{a}^{(l-1)}})^T$ | Producto externo: $(n_l \times 1)(1 \times n_{l-1})$ | $(n_l \times n_{l-1})$ |

---

## 3. Funciones de Activación: Dos Roles Completamente Distintos

En muchos cursos introductorios se simplifica diciendo que las funciones de activación *"solo sirven para el gradiente"*. En investigación debemos separar rigurosamente sus **dos papeles matemáticos**:

### 3.1. En la Capa de Salida — El Enlace Canónico (GLMs)

Desde la perspectiva estadística de los **Modelos Lineales Generalizados (GLMs)**, si asumimos que nuestra variable objetivo $\acc{y}$ sigue una distribución de la familia exponencial, la activación de la última capa es la **inversa de su función de enlace canónico**:

| Tipo de problema | Distribución asumida para $\acc{y}$ | Activación de salida | Pérdida natural (*Negative Log-Likelihood*) |
| :--- | :--- | :--- | :--- |
| **Regresión continua** | Gaussiana $\mathcal{N}(\mu, \sigma^2)$ | **Identidad (Lineal)** | Error Cuadrático Medio (MSE) |
| **Clasificación binaria** | Bernoulli$(p)$ | **Sigmoide** $\sigma(z)$ | *Binary Cross-Entropy* (BCE) |
| **Clasificación multiclase** | Categórica$(\mathbf{p})$ | **Softmax** | *Cross-Entropy* categórica |

**Propiedad clave para el tablero:** Cuando combinas la activación canónica con su pérdida natural (*Negative Log-Likelihood*), la derivada de la función de activación **se cancela algebraicamente** en la regla de la cadena y el gradiente respecto al logit $\fwd{z}$ queda extraordinariamente limpio:

<div class="math-card" markdown="1">
  <div class="math-card-title">Cancelación Canónica en la Capa de Salida</div>

$$
\bwd{\frac{\partial \loss}{\partial z}} = \fwd{\hat{y}} - \acc{y}
$$

</div>

??? note "Ver demostración en 3 líneas (Sigmoide + Binary Cross-Entropy)"
    La pérdida BCE es $\acc{\loss} = -\left[\acc{y}\ln\fwd{\hat{y}} + (1-\acc{y})\ln(1-\fwd{\hat{y}})\right]$ con $\fwd{\hat{y}} = \sigma(\fwd{z})$. Aplicando la regla de la cadena y usando $\sigma'(\fwd{z}) = \fwd{\hat{y}}(1 - \fwd{\hat{y}})$:

    $$
    \bwd{\frac{\partial \loss}{\partial z}}
    = \left(-\frac{\acc{y}}{\fwd{\hat{y}}} + \frac{1-\acc{y}}{1-\fwd{\hat{y}}}\right) \cdot \fwd{\hat{y}}(1-\fwd{\hat{y}})
    = -\acc{y}(1-\fwd{\hat{y}}) + (1-\acc{y})\fwd{\hat{y}}
    = \fwd{\hat{y}} - \acc{y}.
    $$

    ¡La derivada $\sigma'(z)$ desaparece por completo! Por eso BCE evita el estancamiento que sufriría MSE + Sigmoide en la salida.

---

### 3.2. En las Capas Ocultas — Geometría y No Linealidad

¿Qué ocurre si eliminamos las funciones de activación no lineales en las capas ocultas? Un desastre algebraico conocido como **colapso lineal**:

$$
\prm{W_2}\!\left(\prm{W_1} \fwd{x}\right) = \left(\prm{W_2}\prm{W_1}\right)\fwd{x} = \prm{W_{\text{total}}}\fwd{x}
$$

Apilar 100 capas lineales sin activación no lineal equivale matemáticamente a **un solo perceptrón de 1969**. El rol de las activaciones ocultas es **doblar, recortar o comprimir el espacio** para desenredar datos no lineales y volverlos linealmente separables en la última capa.

### 3.3. La Sigmoide: Ecuaciones Diferenciales y Torres de Cybenko

La función sigmoide $\sigma(t) = \frac{1}{1+e^{-t}}$ no fue inventada al azar por ingenieros de IA: es la solución exacta de la **Ecuación Diferencial Logística** (clásica en biología de poblaciones y sistemas con saturación):

<div class="math-card" markdown="1">
  <div class="math-card-title">Ecuación Diferencial Logística</div>

$$
\frac{dy}{dt} = y(1 - y) \quad \Longleftrightarrow \quad \sigma'(z) = \sigma(z)\bigl(1 - \sigma(z)\bigr)
$$

</div>

Además, la sigmoide nos da la **intuición visual más bella del Teorema de Cybenko (1989)**: si restas dos sigmoides desplazadas con pendiente alta, obtienes un bloque o **"torre"**. Si sumas muchas torres con distintas alturas, puedes reconstruir cualquier función continua.

<div class="interactive-box">
  <div class="interactive-header">
    <span>INTERACTIVO 4 · Constructor de "Torres" de Cybenko (1989)</span>
    <span>Aumenta K y la pendiente w para ver caer el error</span>
  </div>
  <iframe class="interactive-frame" src="../interactivos/cybenko_torres.html" height="420" loading="lazy" title="Constructor interactivo de torres de Cybenko"></iframe>
</div>

---

## 4. El Puente hacia la Tarea y la Sesión 1B

Hemos visto por qué la Sigmoide fue la protagonista de 1986 y 1989. Sin embargo, observa con atención el **panel derecho** de la siguiente figura:

<div class="figure-card"  markdown="1" >
  <img src="../assets/activaciones_derivadas.svg" alt="Comparación de Sigmoide, Tanh y ReLU junto con sus derivadas" />
  <div class="figure-caption"  markdown="span" >
    <strong>Figura 2:</strong> A la izquierda, las funciones de activación $\sigma(z)$, $\tanh(z)$ y $\ReLU(z)$. A la derecha, sus derivadas. Observa la línea punteada roja: la derivada de la Sigmoide <strong>nunca supera $0.25$</strong>, y en los extremos cae prácticamente a $0$.
  </div>
</div>

!!! question "Pregunta de cierre para reflexionar antes de la Sesión 1B"
    Recuerda nuestra fórmula del Efecto Dominó en Backpropagation: para llegar a la primera capa, multiplicamos $\sigma'(z_l)$ una vez por cada capa de la red.
    **Si cada capa multiplica el gradiente por a lo sumo $0.25$, ¿qué le ocurre al aprendizaje en una red de más de 5 capas? ¿Cómo lo soluciona ReLU?**

    [:octicons-arrow-right-24: Resolver la Tarea de Profundización](tarea.md)
