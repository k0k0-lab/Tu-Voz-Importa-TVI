import React from 'react';
import heroStudentsImg from '../assets/hero-students.jpg';

export default function Hero({ onStartSurvey, onOpenWall, onMeetNubi }) {
  return (
    <section id="inicio" className="hero-section">
      {/* Formal Split Hero matching editorial mockup: Copy Left + Static Photo Right */}
      <div className="hero-split-grid">
        <div className="hero-copy-col">
          <div className="hero-eyebrow">
            INICIATIVA ESTUDIANTIL • IGUALDAD Y CONVIVENCIA ESCOLAR
          </div>

          <h1 className="hero-title">
            Hagamos de la escuela un{' '}
            <span className="hero-accent-highlight">#espacioseguro</span>{' '}
            para todxs.
          </h1>

          <p className="hero-description">
            Queremos romper el silencio alrededor de la desigualdad de género,
            los estereotipos en el aula y el acoso escolar. Cuando cada estudiante es escuchado con respeto,
            la escuela se convierte en un lugar digno para aprender y crecer.
          </p>

          <p className="hero-action-prompt">
            Explora cada sección de la plataforma, responde nuestra encuesta breve o comparte tu vivencia de forma anónima.
          </p>

          <div className="hero-cta-group">
            <button type="button" onClick={onStartSurvey} className="btn-mockup-sage">
              Haz la encuesta
            </button>

            <button type="button" onClick={onOpenWall} className="btn-mockup-dark">
              Muro de Voces
            </button>

            <button type="button" onClick={onMeetNubi} className="btn-mockup-dark btn-mockup-support">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                <path
                  d="M12 3L5 6V11.5C5 16.2 8 20.4 12 21.5C16 20.4 19 16.2 19 11.5V6L12 3Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path d="M9.5 12.2L11.2 13.9L14.8 10.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Soporte Espacio Seguro</span>
            </button>
          </div>
        </div>

        <div className="hero-visual-col">
          <div className="hero-image-frame">
            <img
              src={heroStudentsImg}
              alt="Estudiantes leyendo y aprendiendo juntos en biblioteca escolar"
              className="hero-header-image"
            />
          </div>
        </div>
      </div>

      {/* Minimalist 3-Column Strip with Thin-Line Icons matching Mockup */}
      <div className="hero-quick-cards">
        <div className="quick-card-minimal">
          <div className="qc-svg-icon" aria-hidden="true">
            <svg viewBox="0 0 40 40" width="38" height="38" fill="none">
              <path
                d="M7 12C7 9.8 8.8 8 11 8H25C27.2 8 29 9.8 29 12V20C29 22.2 27.2 24 25 24H15L9 28V24H11C8.8 24 7 22.2 7 20V12Z"
                stroke="#386641"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M21 24H29C31.2 24 33 22.2 33 20V15C33 13.5 32.1 12.2 30.8 11.5"
                stroke="#386641"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="14" cy="16" r="1.1" fill="#386641" />
              <circle cx="18" cy="16" r="1.1" fill="#386641" />
              <circle cx="22" cy="16" r="1.1" fill="#386641" />
            </svg>
          </div>
          <div className="qc-text">
            <strong>Empatía y Respeto:</strong>
            <span>Fomenta la comprensión y el respeto mutuo entre estudiantes.</span>
          </div>
        </div>

        <div className="quick-card-minimal">
          <div className="qc-svg-icon" aria-hidden="true">
            <svg viewBox="0 0 40 40" width="38" height="38" fill="none">
              <path
                d="M20 6L9 10.5V19C9 26.5 13.7 32.8 20 35C26.3 32.8 31 26.5 31 19V10.5L20 6Z"
                stroke="#386641"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M15.5 20.5L18.5 23.5L25 16.5"
                stroke="#386641"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="qc-text">
            <strong>Confianza y Seguridad:</strong>
            <span>Crea un entorno seguro para expresar dudas y preocupaciones sin miedo.</span>
          </div>
        </div>

        <div className="quick-card-minimal">
          <div className="qc-svg-icon" aria-hidden="true">
            <svg viewBox="0 0 40 40" width="38" height="38" fill="none">
              <circle cx="17" cy="11" r="3.5" stroke="#386641" strokeWidth="1.6" />
              <path
                d="M11 20C11 17.8 12.8 16 15 16H19C21.2 16 23 17.8 23 20V25H20V33H14V25H11V20Z"
                stroke="#386641"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M24 14L31 10.5M26 22H32" stroke="#386641" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <div className="qc-text">
            <strong>Bienestar y Rendimiento:</strong>
            <span>Mejora el bienestar emocional y el rendimiento académico de todxs.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
