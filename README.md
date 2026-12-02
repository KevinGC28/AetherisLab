# Aetheris — Semillero de Investigación en Machine Learning

> **De estudiantes para estudiantes.** Un recorrido cronológico, visual y matemáticamente riguroso desde los cimientos de *Backpropagation* (1969–1989) hasta los *Transformers* modernos.

**Autor y coordinador:** Kevin Giraldo Castañeda  
**Objetivo:** Consolidar a **Aetheris** como el grupo de investigación en aprendizaje automático más grande de habla hispana, impulsando el desarrollo de tecnologías de vanguardia para la generación y democratización del conocimiento en español.

---

## Estructura del Repositorio

```text
AetherisLab/
├── .github/workflows/deploy-docs.yml     # Despliegue automático a GitHub Pages
├── mkdocs.yml                            # Configuración del sitio (MkDocs Material)
├── docs/                                 # Sitio web interactivo del semillero
│   ├── index.md                          # Portada y mapa del syllabus (7 clases)
│   ├── assets/                           # Tema Negro/Blanco + Morado, MathJax y Syllabus PDF
│   └── modulo-01-renacimiento/
│       └── clase-01-backpropagation/     # Sesión 1A, Sesión 1B, Tarea, Referencias e Interactivos
├── src/                                  # Código Python reproducible y motor minigrad
└── notebooks/                            # Notebooks de práctica (Jupyter / Google Colab)
```

---

## Cómo ver el sitio web en local

1. Instala las dependencias (Python 3.10+):

```bash
pip install -r requirements.txt
```

2. Levanta el servidor local de documentación:

```bash
mkdocs serve
```

3. Abre `http://127.0.0.1:8000` en tu navegador.

## Publicación en GitHub Pages

El repositorio incluye un flujo automático en `.github/workflows/deploy-docs.yml`. Solo debes activar GitHub Pages en **Settings → Pages → Source: GitHub Actions** y cada `git push` a `main` publicará automáticamente la última versión del sitio.
