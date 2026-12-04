"""
Aetheris — Semillero de Investigación en Machine Learning
Piloto Manim · Sesión 1A · El Ciclo de Aprendizaje (5 Pasos)

Render local (sin dependencia de LaTeX):
    manim -qm --format=mp4 -o ciclo_aprendizaje.mp4 src/modulo_01_backprop/animaciones/ciclo_aprendizaje.py CicloAprendizaje
"""

from manim import *

BG_COLOR = "#09090b"
SURFACE = "#141418"
BORDER = "#27272a"
TEXT_MAIN = "#f4f4f5"
TEXT_MUTED = "#a1a1aa"
FWD = "#38bdf8"
PRM = "#34d399"
BWD = "#fb7185"
ACCENT = "#e2a8f8"


class CicloAprendizaje(Scene):
    def construct(self):
        self.camera.background_color = BG_COLOR

        title = Text("El Ciclo de Aprendizaje en 5 Pasos", font_size=34, color=TEXT_MAIN, weight=BOLD)
        subtitle = Text("Inicializamos una vez y repetimos los pasos 2 → 5 hasta minimizar la Loss", font_size=18, color=TEXT_MUTED)
        header = VGroup(title, subtitle).arrange(DOWN, buff=0.12).to_edge(UP, buff=0.35)
        self.play(FadeIn(header, shift=DOWN * 0.2), run_time=0.7)

        def make_box(num, name, sub, col, pos, width=2.85):
            rect = RoundedRectangle(
                corner_radius=0.16, width=width, height=1.12,
                color=BORDER, fill_color=SURFACE, fill_opacity=1, stroke_width=1.8
            ).move_to(pos)
            badge = Text(num, font_size=15, color=col, weight=BOLD)
            t_main = Text(name, font_size=19, color=TEXT_MAIN, weight=BOLD)
            t_sub = Text(sub, font_size=13.5, color=TEXT_MUTED)
            txt = VGroup(VGroup(badge, t_main).arrange(RIGHT, buff=0.14), t_sub).arrange(DOWN, buff=0.08).move_to(rect)
            return VGroup(rect, txt)

        # Centro del ciclo desplazado ligeramente a la derecha para dar espacio al Paso 1
        cx = RIGHT * 1.45 + DOWN * 0.45

        p1 = make_box("1.", "Inicialización", "Pesos aleatorios (1 vez)", PRM, LEFT * 4.65 + UP * 1.35, width=2.95)
        p2 = make_box("2.", "Forward Pass", "Predicción ŷ + memoria", FWD, cx + UP * 1.8)
        p3 = make_box("3.", "Cálculo de Loss", "Medir error L(ŷ, y)", ACCENT, cx + RIGHT * 3.25)
        p4 = make_box("4.", "Backward Pass", "Regla de la cadena", BWD, cx + DOWN * 1.8)
        p5 = make_box("5.", "Actualizar Pesos", "w ← w − η·∂L/∂w", PRM, cx + LEFT * 3.25)

        # Flechas
        a12 = Arrow(p1.get_right(), p2.get_left(), buff=0.12, color=PRM, stroke_width=2.6, max_tip_length_to_length_ratio=0.16)
        a23 = CurvedArrow(p2.get_right() + RIGHT * 0.08, p3.get_top() + UP * 0.08, angle=-0.45, color=BORDER, stroke_width=2.8, tip_length=0.18)
        a34 = CurvedArrow(p3.get_bottom() + DOWN * 0.08, p4.get_right() + RIGHT * 0.08, angle=-0.45, color=BORDER, stroke_width=2.8, tip_length=0.18)
        a45 = CurvedArrow(p4.get_left() + LEFT * 0.08, p5.get_bottom() + DOWN * 0.08, angle=-0.45, color=BORDER, stroke_width=2.8, tip_length=0.18)
        a52 = CurvedArrow(p5.get_top() + UP * 0.08, p2.get_left() + LEFT * 0.08, angle=-0.45, color=BORDER, stroke_width=2.8, tip_length=0.18)

        # Medidor central del ciclo
        meter_bg = RoundedRectangle(corner_radius=0.16, width=2.7, height=1.18, color=BORDER, fill_color="#0d0d11", fill_opacity=1, stroke_width=1.4).move_to(cx)
        meter_ep = Text("Iteración 0", font_size=16, color=TEXT_MUTED).move_to(cx + UP * 0.24)
        meter_loss = Text("Loss: —", font_size=22, color=ACCENT, weight=BOLD).move_to(cx + DOWN * 0.18)
        meter = VGroup(meter_bg, meter_ep, meter_loss)

        self.play(
            FadeIn(p1, p2, p3, p4, p5),
            Create(a12), Create(a23), Create(a34), Create(a45), Create(a52),
            FadeIn(meter),
            run_time=1.2,
        )

        # Paso 1: entrada inicial al ciclo
        self.play(p1[0].animate.set_stroke(PRM, 3.5), run_time=0.45)
        dot = Dot(a12.get_start(), color=PRM, radius=0.09)
        self.play(MoveAlongPath(dot, a12), run_time=0.65)
        self.play(p1[0].animate.set_stroke(BORDER, 1.8), FadeOut(dot), run_time=0.25)

        # 2 vueltas rápidas al ciclo mostrando cómo cae la Loss
        cycle_steps = [
            (p2, a23, FWD),
            (p3, a34, ACCENT),
            (p4, a45, BWD),
            (p5, a52, PRM),
        ]
        epochs = [
            ("Iteración 1", "Loss: 0.42", ACCENT),
            ("Iteración 2", "Loss: 0.14", FWD),
            ("Iteración 3", "Loss: 0.03 ✓", PRM),
        ]

        for ep_idx, (ep_txt, loss_txt, loss_col) in enumerate(epochs):
            speed = 0.55 if ep_idx == 0 else 0.36
            for box, arrow, col in cycle_steps:
                self.play(box[0].animate.set_stroke(col, 3.4), run_time=speed * 0.55)
                if box is p3:
                    new_ep = Text(ep_txt, font_size=16, color=TEXT_MUTED).move_to(cx + UP * 0.24)
                    new_loss = Text(loss_txt, font_size=22, color=loss_col, weight=BOLD).move_to(cx + DOWN * 0.18)
                    self.play(
                        ReplacementTransform(meter_ep, new_ep),
                        ReplacementTransform(meter_loss, new_loss),
                        meter_bg.animate.set_stroke(loss_col, 1.8),
                        run_time=speed * 0.7,
                    )
                    meter_ep, meter_loss = new_ep, new_loss

                # En la última iteración no necesitamos volver a girar tras Paso 5
                if not (ep_idx == len(epochs) - 1 and box is p5):
                    pulse = Dot(arrow.get_start(), color=col, radius=0.085)
                    self.play(
                        arrow.animate.set_color(col),
                        MoveAlongPath(pulse, arrow),
                        run_time=speed,
                    )
                    self.play(
                        FadeOut(pulse),
                        box[0].animate.set_stroke(BORDER, 1.8),
                        arrow.animate.set_color(BORDER),
                        run_time=speed * 0.45,
                    )
                else:
                    self.play(box[0].animate.set_stroke(PRM, 3.4), run_time=0.25)

        self.wait(1.8)
