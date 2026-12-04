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

Para entender *Backpropagation* como un investigador, primero miremos **el drama histórico** que lo hizo necesario. La historia de las redes neuronales no fue una línea recta: fue un choque entre la ingeniería empírica y la matemática pura.

<div class="aetheris-timeline">
  <div class="timeline-item">
    <div class="timeline-meta">
      <span class="timeline-year">1969</span>
      <span class="timeline-authors">Minsky &amp; Papert</span>
    </div>
    <div class="timeline-title">El Muro Lineal del Perceptrón</div>
    <div class="timeline-desc">Demuestran que una sola capa solo traza hiperplanos lineales y es incapaz de resolver problemas no lineales básicos como <strong>XOR</strong>.</div>
    <div class="timeline-bridge">↓ Detona 17 años del primer Invierno de la IA</div>
  </div>

  <div class="timeline-item">
    <div class="timeline-meta">
      <span class="timeline-year">1986</span>
      <span class="timeline-authors">Rumelhart, Hinton &amp; Williams (<em>Nature</em>)</span>
    </div>
    <div class="timeline-title">El Renacimiento Empírico: Backpropagation</div>
    <div class="timeline-desc">Resuelven el <em>Problema de Asignación de Crédito</em> aplicando sistemáticamente la regla de la cadena para entrenar redes con capas ocultas.</div>
    <div class="timeline-bridge">↓ Pregunta abierta: ¿chocarán las capas ocultas contra otro muro en dimensiones altas?</div>
  </div>

  <div class="timeline-item">
    <div class="timeline-meta">
      <span class="timeline-year">1989</span>
      <span class="timeline-authors">George Cybenko</span>
    </div>
    <div class="timeline-title">La Validación Matemática: Aproximación Universal</div>
    <div class="timeline-desc">Demuestra (con análisis funcional) que una red con una sola capa oculta sigmoidal puede aproximar cualquier función continua con precisión arbitraria.</div>
    <div class="timeline-bridge">↓ Límite práctico: una capa ancha puede requerir neuronas exponenciales</div>
  </div>

  <div class="timeline-item">
    <div class="timeline-meta">
      <span class="timeline-year">Hoy</span>
      <span class="timeline-authors">Deep Learning Moderno</span>
    </div>
    <div class="timeline-title">Profundidad y Representaciones Jerárquicas</div>
    <div class="timeline-desc">Apilar capas permite <strong>doblar el espacio</strong> sucesivamente (como plegar una hoja de papel antes de hacer un solo corte) con exponencialmente menos parámetros.</div>
  </div>
</div>

### 1.1. 1969 — El Muro del Perceptrón (Minsky y Papert)

Marvin Minsky y Seymour Papert demostraron que un **perceptrón simple** (sin capas ocultas) solo calcula un hiperplano lineal $\textcolor{SeaGreen}{w}^T \textcolor{CornflowerBlue}{x} + \textcolor{SeaGreen}{b} = 0$. En consecuencia, no puede separar funciones no lineales elementales como **XOR**.

!!! tip "Probémoslo juntos antes de seguir"
    En el simulador inferior, movamos $\textcolor{SeaGreen}{w_1, w_2, b}$ con el Perceptrón de 1969 e intentemos separar los puntos morados de los azules. Luego cambiemos a **1986 · 1 Capa Oculta** y miremos cómo el espacio se dobla para alcanzar el 100%.

<div class="interactive-box">
  <div class="interactive-header">
    <span>INTERACTIVO 1 · El Muro de XOR (1969 vs. 1986)</span>
    <span>Mueva los deslizadores y compare</span>
  </div>
  <iframe class="interactive-frame" src="../interactivos/xor_muro.html" height="455" loading="lazy" title="Simulador interactivo del muro de XOR"></iframe>
</div>

### 1.2. 1986 — El Renacimiento Empírico (Rumelhart, Hinton y Williams)

Añadir capas ocultas resolvía XOR, pero abría un problema mucho más difícil: el **Problema de Asignación de Crédito** (*Credit Assignment Problem*). Si una red con neuronas internas se equivoca al final, *¿qué peso interno tiene la culpa y en qué dirección debemos moverlo?*

En 1986, Rumelhart, Hinton y Williams publicaron su paper histórico en *Nature* (ver [Referencias](referencias.md)), popularizando **Backpropagation**: una aplicación eficiente de la regla de la cadena para propagar el error desde la salida hasta la primera capa.

### 1.3. 1989 — La Validación Matemática (Teorema de Cybenko)

Aun con Backpropagation funcionando en la práctica, los matemáticos desconfiaban: *¿y si una red con capa oculta resuelve XOR, pero vuelve a chocar contra una función más compleja en dimensiones altas?*

En 1989, **George Cybenko** (ver [Referencias](referencias.md)) demostró con análisis funcional que una red con **una sola capa oculta** y activación sigmoidal puede aproximar cualquier función continua con precisión arbitraria. Si usted quiere ver la demostración visual construyendo "torres" con sigmoides, revisemos el **[Apéndice D · Explicación Visual de Cybenko](apendices/cybenko-visual.md)**.

!!! warning "Tres aclaraciones críticas para no caer en mitos de clase"
    1. **1 capa oculta $\neq$ 1 capa de pesos:** El perceptrón de 1969 tiene **1 matriz de pesos** ($\textcolor{SeaGreen}{W_1}$) y no usa Backprop. La red de Cybenko tiene **2 matrices de pesos** ($\textcolor{SeaGreen}{W_1}$ y $\textcolor{SeaGreen}{W_2}$) y **sí requiere Backpropagation**.
    2. **Existencia $\neq$ Aprendizaje:** Cybenko probó que los pesos óptimos *existen*, no cómo encontrarlos ni que sean fáciles de optimizar.
    3. **La mala interpretación de los 90:** Muchos citaron a Cybenko para decir que *"no hacían falta redes profundas"*. Hoy sabemos (ver [Montúfar et al. en Referencias](referencias.md)) que una sola capa oculta puede requerir un número **exponencial** de neuronas. Apilar capas permite **doblar el espacio** varias veces antes de hacer un solo corte recto.

---

## 2. Backpropagation Paso a Paso: El Ciclo de Aprendizaje

Entrenar una red neuronal no es un truco misterioso: es un **ciclo repetitivo de 5 pasos** muy concreto. Hagamos el recorrido completo primero en una red sencilla de **3 capas con 1 neurona por capa** ($1 \to 1 \to 1$), y luego miremos cómo se generaliza directamente a matrices de $N$ neuronas.

<div class="figure-card">
  <video autoplay loop muted playsinline style="width:100%; border-radius:8px; background:#09090b; display:block;">
    <source src="../assets/videos/ciclo_aprendizaje.mp4" type="video/mp4">
    Su navegador no soporta la reproducción de video HTML5.
  </video>
  <div class="figure-caption">
    <strong>Animación (Manim):</strong> Inicializamos los pesos una sola vez (Paso 1) y luego repetimos el ciclo <em>Forward → Loss → Backward → Actualizar Pesos</em> hasta reducir el error al mínimo.
  </div>
</div>

---

### Paso 1 — Inicialización de Pesos

Antes de ver el primer dato, la red no sabe nada: debemos darle valores iniciales a sus parámetros $\textcolor{SeaGreen}{w_1, b_1, w_2, b_2, w_3, b_3}$. Miremos en la siguiente animación qué pasa cuando ponemos todo en cero frente a inicializar con valores aleatorios pequeños:

<div class="figure-card" markdown="1">
  <video autoplay loop muted playsinline style="width:100%; border-radius:8px; background:#09090b; display:block;">
    <source src="../assets/videos/paso1_inicializacion.mp4" type="video/mp4">
    Su navegador no soporta la reproducción de video HTML5.
  </video>
  <div class="figure-caption" mardown="span">
    <strong>Animación 1 (Manim):</strong> Si inicializamos todos los pesos en cero, las neuronas producen la misma activación y reciben el mismo gradiente (<em>trampa de simetría</em>). Inicializar con valores aleatorios pequeños rompe la simetría para que cada neurona aprenda un rasgo diferente.
  </div>
</div>

---

### Paso 2 — Forward Pass (Propagación hacia adelante)

Ahora tomemos un dato de entrada $\textcolor{CornflowerBlue}{x}$ y hagámoslo viajar de izquierda a derecha a través de las 3 capas con activación sigmoide $\sigma(\cdot)$. Observemos cómo se construye cada capa y cómo guardamos las activaciones intermedias en memoria:

<div class="figure-card" markdown="1">
  <video autoplay loop muted playsinline style="width:100%; border-radius:8px; background:#09090b; display:block;">
    <source src="../assets/videos/paso2_forward_pass.mp4" type="video/mp4">
    Su navegador no soporta la reproducción de video HTML5.
  </video>
  <div class="figure-caption" markdown="span">
    <strong>Animación 2 (Manim):</strong> Propagación hacia adelante en la red $1 \to 1 \to 1$. En cada capa calculamos la pre-activación $z_l$, aplicamos la sigmoide $\sigma(z_l)$ y guardamos $(z_l, a_l)$ en memoria para reutilizarlas durante el <em>Backward Pass</em>.
  </div>
</div>

??? note "Ver las ecuaciones del Forward Pass en texto (referencia rápida)"

    $$
    \begin{aligned}
    \text{Capa 1:} \qquad \textcolor{CornflowerBlue}{z_1} &= \textcolor{SeaGreen}{w_1}\textcolor{CornflowerBlue}{x} + \textcolor{SeaGreen}{b_1}, & \textcolor{CornflowerBlue}{a_1} &= \sigma(\textcolor{CornflowerBlue}{z_1}) \\
    \text{Capa 2:} \qquad \textcolor{CornflowerBlue}{z_2} &= \textcolor{SeaGreen}{w_2}\textcolor{CornflowerBlue}{a_1} + \textcolor{SeaGreen}{b_2}, & \textcolor{CornflowerBlue}{a_2} &= \sigma(\textcolor{CornflowerBlue}{z_2}) \\
    \text{Capa 3:} \qquad \textcolor{CornflowerBlue}{z_3} &= \textcolor{SeaGreen}{w_3}\textcolor{CornflowerBlue}{a_2} + \textcolor{SeaGreen}{b_3}, & \textcolor{CornflowerBlue}{\hat{y}} &= \sigma(\textcolor{CornflowerBlue}{z_3})
    \end{aligned}
    $$

Miremos un detalle clave que retomaremos en la [Sesión 1B](sesion-1b-codigo.md): durante este paso debemos **guardar en memoria las activaciones intermedias** ($\textcolor{CornflowerBlue}{z_1, a_1, z_2, a_2, z_3, \hat{y}}$), porque las necesitaremos para calcular derivadas cuando nos devolvamos.

---

### Paso 3 — Cálculo de la Pérdida (Loss)

Ya tenemos una predicción $\textcolor{CornflowerBlue}{\hat{y}}$, pero necesitamos un número único que nos diga **qué tan mal nos fue** frente al valor real $\textcolor{Orchid}{y}$. Para este ejemplo usemos el error cuadrático:

<div class="math-card" markdown="1">
  <div class="math-card-title">Paso 3 · Función de Pérdida (Loss)</div>

$$
\textcolor{Orchid}{\mathcal{L}} = \frac{1}{2}(\textcolor{CornflowerBlue}{\hat{y}} - \textcolor{Orchid}{y})^2
$$

</div>

Si usted se pregunta **de dónde salen exactamente MSE o Binary Cross-Entropy** (y por qué no usamos simplemente el porcentaje de aciertos), hagamos una pausa recomendada en el **[Apéndice B · ¿De dónde sale la Función de Pérdida y por qué?](apendices/funcion-de-perdida.md)**.

---

### Paso 4 — Backward Pass (Regla de la Cadena)

Aquí llega el corazón de la clase. Preguntémonos: **si empujamos un poquito el peso $\textcolor{SeaGreen}{w_1}$ ($\Delta w_1$), ¿cuánto se mueve cada capa y cuánto cambia la pérdida final $\textcolor{Orchid}{\mathcal{L}}$?**

Antes de ver las ecuaciones, **movamos directamente $\Delta w_1$ en el gráfico interactivo** y miremos en vivo cómo esa perturbación viaja como un conjunto de engranajes (la Regla de la Cadena visual):

<div class="interactive-box">
  <div class="interactive-header">
    <span>INTERACTIVO 2 · Chain Rule Visual: Sensibilidad en Cadena</span>
    <span>Mueva Δw₁, invierta el signo de w₂ y compare Sigmoide vs. ReLU</span>
  </div>
  <iframe class="interactive-frame" src="../interactivos/chain_rule_visual.html" height="475" loading="lazy" title="Gráfico interactivo de sensibilidad y regla de la cadena"></iframe>
</div>

Eso que usted acaba de ver en las flechas es exactamente la **Regla de la Cadena** (también explicada con grafos computacionales por [Chris Olah en Referencias](referencias.md)):

<div class="math-card" markdown="1">
  <div class="math-card-title">Paso 4 · Regla de la Cadena desde la salida hasta w₁</div>

$$
\textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial w_1}} =
\underbrace{\textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial \hat{y}} \cdot \frac{\partial \hat{y}}{\partial z_3}}}_{\textcolor{WildStrawberry}{\delta_3}}
\cdot
\underbrace{\textcolor{SeaGreen}{w_3} \cdot \sigma'(\textcolor{CornflowerBlue}{z_2})}_{\text{engranaje } 3 \to 2}
\cdot
\underbrace{\textcolor{SeaGreen}{w_2} \cdot \sigma'(\textcolor{CornflowerBlue}{z_1})}_{\text{engranaje } 2 \to 1}
\cdot \textcolor{CornflowerBlue}{x}
$$

</div>

Para no repetir multiplicaciones, definimos la **señal de error local** $\textcolor{WildStrawberry}{\delta_l \equiv \frac{\partial \mathcal{L}}{\partial z_l}}$ y nos devolvemos **de derecha a izquierda reutilizando lo que ya calculamos**:

<div class="math-card" markdown="1">
  <div class="math-card-title">Recurrencia de Backpropagation (Escalar, 3 Capas)</div>

$$
\begin{aligned}
\text{Capa 3 (Salida):} \qquad & \textcolor{WildStrawberry}{\delta_3} = (\textcolor{CornflowerBlue}{\hat{y}} - \textcolor{Orchid}{y}) \cdot \sigma'(\textcolor{CornflowerBlue}{z_3}), \qquad & \textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial w_3}} &= \textcolor{WildStrawberry}{\delta_3} \cdot \textcolor{CornflowerBlue}{a_2} \\[6pt]
\text{Capa 2 (Oculta):} \qquad & \textcolor{WildStrawberry}{\delta_2} = \textcolor{WildStrawberry}{\delta_3} \cdot \textcolor{SeaGreen}{w_3} \cdot \sigma'(\textcolor{CornflowerBlue}{z_2}), \qquad & \textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial w_2}} &= \textcolor{WildStrawberry}{\delta_2} \cdot \textcolor{CornflowerBlue}{a_1} \\[6pt]
\text{Capa 1 (Entrada):} \qquad & \textcolor{WildStrawberry}{\delta_1} = \textcolor{WildStrawberry}{\delta_2} \cdot \textcolor{SeaGreen}{w_2} \cdot \sigma'(\textcolor{CornflowerBlue}{z_1}), \qquad & \textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial w_1}} &= \textcolor{WildStrawberry}{\delta_1} \cdot \textcolor{CornflowerBlue}{x}
\end{aligned}
$$

</div>

Y para los sesgos (*biases*), como $\frac{\partial z_l}{\partial b_l} = 1$, simplemente nos queda $\textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial b_l}} = \textcolor{WildStrawberry}{\delta_l}$.

Ahora recorramos juntos los números reales paso a paso en nuestra red 1-1-1:

<div class="interactive-box">
  <div class="interactive-header">
    <span>INTERACTIVO 3 · Simulador Paso a Paso de Backpropagation (Red 1-1-1)</span>
    <span>Avance paso a paso y aplique Descenso de Gradiente</span>
  </div>
  <iframe class="interactive-frame" src="../interactivos/backprop_111.html" height="475" loading="lazy" title="Simulador paso a paso de Backpropagation en red 1-1-1"></iframe>
</div>

---

### Paso 5 — Actualización de Pesos y Nueva Pérdida (El Ciclo)

Con los gradientes en la mano, sabemos hacia dónde **crece** el error. Así que movemos cada peso en la dirección **opuesta**, controlado por la tasa de aprendizaje $\eta > 0$:

<div class="math-card" markdown="1">
  <div class="math-card-title">Paso 5 · Actualización de Pesos (Descenso de Gradiente)</div>

$$
\textcolor{SeaGreen}{w_l}^{(t+1)} = \textcolor{SeaGreen}{w_l}^{(t)} - \eta \, \textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial w_l}}
$$

</div>

Inmediatamente después de actualizar los pesos, **volvemos al Paso 2 (*Forward*) y recalculamos la pérdida $\textcolor{Orchid}{\mathcal{L}}$**: si elegimos bien $\eta$, veremos que la nueva pérdida es **estrictamente menor** que la anterior. Repetir este ciclo miles de veces es lo que llamamos *entrenar una red neuronal*.

!!! info "¿Por qué en la práctica usamos Gradiente Estocástico (SGD) o Mini-Batch?"
    En un dataset real con millones de datos no podemos calcular la pérdida exacta sobre todo el conjunto para dar un solo paso. En su lugar tomamos una **muestra pequeña** (*mini-batch*) que **aproxima la función de error real sin ser exactamente ella**, pero que en promedio apunta en la dirección correcta. Miremos todos los detalles y el simulador interactivo en el **[Apéndice A · Gradient Descent, SGD y Mini-Batch](apendices/optimizacion-gd-sgd.md)**.

---

### Generalización: De 1 Neurona a N Neuronas por Capa

Cuando pasamos de 1 neurona por capa a capas densas con $n_0, n_1, n_2, n_3$ neuronas, **los 5 pasos son idénticos**: solo empaquetamos escalares en vectores y matrices.

<div class="figure-card" markdown="1">
  <img src="../assets/escalar_vs_matricial.svg" alt="Comparación entre red escalar 1-1-1 y generalización matricial de N neuronas por capa" />
  <div class="figure-caption" markdown="span">
    <strong>Figura 1:</strong> La transición de la red de 1 neurona (izquierda) a capas densas de $N$ neuronas (derecha) conserva exactamente las mismas 3 ecuaciones estructurales. El producto escalar pasa a multiplicación matricial y la derivada local se multiplica elemento a elemento ($\odot$, producto de Hadamard).
  </div>
</div>

Comparemos ambas formas lado a lado:

=== "Forma Matricial (N neuronas / capa)"

    $$
    \begin{aligned}
    \text{Forward:} \qquad & \textcolor{CornflowerBlue}{\mathbf{z}^{(l)}} = \textcolor{SeaGreen}{\mathbf{W}^{(l)}} \textcolor{CornflowerBlue}{\mathbf{a}^{(l-1)}} + \textcolor{SeaGreen}{\mathbf{b}^{(l)}}, \qquad \textcolor{CornflowerBlue}{\mathbf{a}^{(l)}} = \sigma\!\left(\textcolor{CornflowerBlue}{\mathbf{z}^{(l)}}\right) \\[6pt]
    \text{Error local:} \qquad & \textcolor{WildStrawberry}{\boldsymbol{\delta}^{(l)}} = \left( \left(\textcolor{SeaGreen}{\mathbf{W}^{(l+1)}}\right)^T \textcolor{WildStrawberry}{\boldsymbol{\delta}^{(l+1)}} \right) \odot \sigma'\!\left(\textcolor{CornflowerBlue}{\mathbf{z}^{(l)}}\right) \\[6pt]
    \text{Gradientes:} \qquad & \textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial \mathbf{W}^{(l)}}} = \textcolor{WildStrawberry}{\boldsymbol{\delta}^{(l)}} \left(\textcolor{CornflowerBlue}{\mathbf{a}^{(l-1)}}\right)^T, \qquad \textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial \mathbf{b}^{(l)}}} = \textcolor{WildStrawberry}{\boldsymbol{\delta}^{(l)}}
    \end{aligned}
    $$

=== "Forma Escalar (1 neurona / capa)"

    $$
    \begin{aligned}
    \text{Forward:} \qquad & \textcolor{CornflowerBlue}{z_l} = \textcolor{SeaGreen}{w_l} \textcolor{CornflowerBlue}{a_{l-1}} + \textcolor{SeaGreen}{b_l}, \qquad \textcolor{CornflowerBlue}{a_l} = \sigma(\textcolor{CornflowerBlue}{z_l}) \\[6pt]
    \text{Error local:} \qquad & \textcolor{WildStrawberry}{\delta_l} = \textcolor{SeaGreen}{w_{l+1}} \, \textcolor{WildStrawberry}{\delta_{l+1}} \cdot \sigma'(\textcolor{CornflowerBlue}{z_l}) \\[6pt]
    \text{Gradientes:} \qquad & \textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial w_l}} = \textcolor{WildStrawberry}{\delta_l} \, \textcolor{CornflowerBlue}{a_{l-1}}, \qquad \textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial b_l}} = \textcolor{WildStrawberry}{\delta_l}
    \end{aligned}
    $$

#### Verificación de Dimensiones (El truco infalible del investigador)

Si alguna vez usted duda de dónde va una transpuesta ($^T$), **revise las dimensiones**: el gradiente de cualquier matriz **siempre** tiene exactamente el mismo tamaño que la matriz original.

| Símbolo | Significado | Dimensión |
| :---: | :--- | :---: |
| $\textcolor{CornflowerBlue}{\mathbf{a}^{(l-1)}}$ | Activaciones de la capa anterior | $(n_{l-1} \times 1)$ |
| $\textcolor{SeaGreen}{\mathbf{W}^{(l)}}$ | Matriz de pesos de la capa $l$ | $(n_l \times n_{l-1})$ |
| $\textcolor{CornflowerBlue}{\mathbf{z}^{(l)}}, \textcolor{WildStrawberry}{\boldsymbol{\delta}^{(l)}}$ | Pre-activación y señal de error en capa $l$ | $(n_l \times 1)$ |
| $\textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial \mathbf{W}^{(l)}}} = \textcolor{WildStrawberry}{\boldsymbol{\delta}^{(l)}} (\textcolor{CornflowerBlue}{\mathbf{a}^{(l-1)}})^T$ | Producto externo: $(n_l \times 1)(1 \times n_{l-1})$ | $(n_l \times n_{l-1})$ |

---

## 3. Funciones de Activación: Dos Roles Distintos

En Deep Learning no podemos meter todas las funciones de activación en la misma bolsa. Separemos con claridad sus **dos funciones**:

1. **En la capa de salida (Enlace Canónico / GLMs):** Según la distribución que asumamos para $\textcolor{Orchid}{y}$ (Gaussiana → Lineal + MSE; Bernoulli → Sigmoide + BCE; Categórica → Softmax + CE), combinar la activación canónica con su pérdida natural cancela la derivada de la activación y deja el gradiente limpio: $\textcolor{WildStrawberry}{\frac{\partial \mathcal{L}}{\partial z}} = \textcolor{CornflowerBlue}{\hat{y}} - \textcolor{Orchid}{y}$ (ver [Stanford CS229 en Referencias](referencias.md)).
2. **En las capas ocultas (Geometría y No Linealidad):** Sin activación no lineal, apilar matrices colapsa en una sola transformación lineal ($\textcolor{SeaGreen}{W_2}(\textcolor{SeaGreen}{W_1}\textcolor{CornflowerBlue}{x}) = \textcolor{SeaGreen}{W_{\text{total}}}\textcolor{CornflowerBlue}{x}$). Las activaciones ocultas doblan y recortan el espacio.

Para estudiar en profundidad Sigmoide (y su conexión con la Ecuación Diferencial Logística $\frac{dy}{dt} = y(1-y)$), Tanh, ReLU, Leaky ReLU, GELU y Softmax, revisemos el **[Apéndice C · Funciones de Activación al Detalle](apendices/funciones-de-activacion.md)**.

<div class="figure-card" markdown="1">
  <img src="../assets/activaciones_derivadas.svg" alt="Comparación de Sigmoide, Tanh y ReLU junto con sus derivadas" />
  <div class="figure-caption" markdown="span">
    <strong>Figura 2:</strong> Izquierda: $\sigma(z)$, $\tanh(z)$ y $\operatorname{ReLU}(z)$. Derecha: sus derivadas. Miremos la línea roja punteada: la derivada de la Sigmoide <strong>nunca supera $0.25$</strong>, y en los extremos cae prácticamente a $0$.
  </div>
</div>

---

## 4. Puente hacia la Tarea y los Apéndices

Miremos lo que acabamos de descubrir al juntar el **Paso 4** (engranajes de la Regla de la Cadena) con la **Figura 2**: para que el gradiente llegue a la primera capa, debemos multiplicar $\sigma'(z_l)$ una vez por cada capa.

!!! question "Pregunta de cierre antes de pasar a la Sesión 1B"
    **Si cada capa sigmoidal multiplica el gradiente por a lo sumo $0.25$, ¿qué le pasa al aprendizaje en una red de más de 5 capas? ¿Y cómo lo resuelve ReLU?**

    [:octicons-arrow-right-24: Ir a la Tarea de Profundización](tarea.md)

### Mapa Rápido de Apéndices de la Sesión 1A

<div class="grid cards" markdown>

-   :material-chart-bell-curve-cumulative: **[Apéndice A · GD, SGD y Mini-Batch](apendices/optimizacion-gd-sgd.md)**

    ---

    Por qué tomamos muestras aleatorias, estimador insesgado y simulador en el paisaje de pérdida.

-   :material-sigma: **[Apéndice B · Origen de la Loss](apendices/funcion-de-perdida.md)**

    ---

    De Máxima Verosimilitud (MLE) a MSE, Binary Cross-Entropy y por qué no optimizamos Accuracy.

-   :material-sine-wave: **[Apéndice C · Activaciones al Detalle](apendices/funciones-de-activacion.md)**

    ---

    GLMs, demostración de $\hat{y}-y$, EDO logística, Sigmoide, Tanh, ReLU, GELU y Softmax.

-   :material-city-variant-outline: **[Apéndice D · Cybenko Visual](apendices/cybenko-visual.md)**

    ---

    Cómo restar sigmoides construye "torres" y simulador interactivo del Teorema de 1989.

</div>
