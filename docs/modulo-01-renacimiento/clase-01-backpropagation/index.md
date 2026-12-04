# Clase 1: Backpropagation Profundo, Geometría y Diferenciación Automática

**Autor:** Kevin Giraldo Castañeda · **Módulo 1:** El Renacimiento Neuronal y la Visión  
**Formato:** 2 sesiones complementarias (**Sesión 1A:** Teoría y Matemática | **Sesión 1B:** Código y Geometría)

---

## ¿Qué vamos a dominar en esta clase?

Al finalizar la Clase 1, usted podrá:

1. **Explicar el arco histórico real (1969 → 1986 → 1989)** que conecta el fracaso lineal del Perceptrón con *Backpropagation* y el Teorema de Aproximación Universal de Cybenko.
2. **Derivar y ejecutar Backpropagation a mano**, primero en una red escalar de 3 capas (1 neurona por capa) y luego en su forma matricial general para $N$ neuronas.
3. **Justificar el uso de Gradiente Estocástico (SGD)** como un estimador insesgado y computacionalmente viable del paisaje real de error.
4. **Distinguir los dos roles matemáticos de las funciones de activación**: enlace canónico (GLMs) en la salida vs. deformación geométrica no lineal en las capas ocultas.
5. **Diagnosticar el desvanecimiento del gradiente** ($\sigma'(0) = 0.25$) y entender cómo ReLU y los motores de diferenciación automática (`micrograd` / PyTorch Autograd) sostienen el Deep Learning actual.

---

## Navegación de la Clase 1

<div class="grid cards" markdown>

-   :material-math-integral: **Sesión 1A · Teoría, Matemática e Interactivos**

    ---

    Historia (1969–1989), simulador de XOR, Backpropagation 1-1-1 paso a paso, SGD, generalización matricial, GLMs y torres de Cybenko.

    [:octicons-arrow-right-24: Entrar a la Sesión 1A](sesion-1a-teoria.md)

-   :material-code-braces: **Sesión 1B · Hardware, `micrograd` y Geometría (SVD)**

    ---

    PyTorch Autograd + CUDA, los 4 retos para construir nuestro propio motor de diferenciación automática y visualización geométrica $2\text{D} \to 3\text{D} \to 1\text{D}$.

    [:octicons-arrow-right-24: Ver plan de la Sesión 1B](sesion-1b-codigo.md)

-   :material-lightbulb-on-outline: **Tarea de Profundización**

    ---

    Derivada exacta de la Sigmoide, colapso exponencial en 5 capas ($(0.25)^5$) y comparación con ReLU (incluye solución paso a paso).

    [:octicons-arrow-right-24: Ir a la Tarea](tarea.md)

-   :material-book-open-page-variant: **Referencias y Lecturas**

    ---

    Papers originales (Rumelhart 1986, Cybenko 1989), recursos visuales (Karpathy, 3Blue1Brown, Olah, Nielsen) y líneas futuras de investigación.

    [:octicons-arrow-right-24: Ver Referencias](referencias.md)

</div>

---

## Código de Colores Pedagógico

En todas las ecuaciones y simuladores de esta clase mantendremos una paleta visual constante para que usted identifique de un vistazo qué papel juega cada símbolo:

<div class="color-legend" markdown="1">
  <span class="legend-pill" markdown="span"><span class="legend-dot dot-fwd"></span> Azul: Flujo Forward ($x, z, a, \hat{y}$)</span>
  <span class="legend-pill" markdown="span"><span class="legend-dot dot-prm"></span> Verde: Parámetros entrenables ($w, b, W$)</span>
  <span class="legend-pill" markdown="span"><span class="legend-dot dot-bwd"></span> Rojo/Rosa: Señales de error y gradientes ($\delta, \frac{\partial \mathcal{L}}{\partial w}$)</span>
  <span class="legend-pill" markdown="span"><span class="legend-dot dot-acc"></span> Morado: Función de pérdida y conceptos clave ($\mathcal{L}, y$)</span>
</div>
