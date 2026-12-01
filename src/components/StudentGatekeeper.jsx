import React, { useState } from 'react';
import { FILTRO_VALIDACION_ESTUDIANTE } from '../data/tviData';
import {
  registerStudentJS,
  loginStudentJS,
  completeStudentOnboardingJS,
} from '../services/authService';

export default function StudentGatekeeper({ currentStudent = null, onAuthenticated, onLogout }) {
  const [tab, setTab] = useState('login'); // 'login' | 'registro'

  // Easy account creation form state
  const [alias, setAlias] = useState('');
  const [password, setPassword] = useState('');
  const avatares = ['🎓', '🍃', '🔬', '🎨', '📚', '🛡️', '🌱', '🕊️'];
  const [selectedAvatar, setSelectedAvatar] = useState('🎓');

  // One-time post-registration questionnaire state
  const [nivel, setNivel] = useState('');
  const [respuestaSituacion, setRespuestaSituacion] = useState('');
  const [respuestaIntencion, setRespuestaIntencion] = useState('');
  const [compromisoAceptado, setCompromisoAceptado] = useState(false);

  // Login form state
  const [loginAlias, setLoginAlias] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Status & validation states
  const [errorMessage, setErrorMessage] = useState('');
  const [isBlocked, setIsBlocked] = useState(false);

  const isOnboardingStep = Boolean(currentStudent && currentStudent.onboardingCompleted === false);

  // Step 1: Easy account creation backed purely by JS authService
  const handleRegister = (e) => {
    e.preventDefault();
    setErrorMessage('');

    const result = registerStudentJS({
      alias,
      password,
      avatar: selectedAvatar,
    });

    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    onAuthenticated(result.user);
  };

  // Step 2: One-time post-registration student validation questionnaire (asks until completed)
  const handleCompleteOnboarding = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!nivel) {
      setErrorMessage('Por favor selecciona tu nivel académico actual.');
      return;
    }

    if (nivel === 'adulto_externo') {
      setIsBlocked(true);
      return;
    }

    if (!respuestaSituacion || !respuestaIntencion) {
      setErrorMessage('Por favor responde todas las preguntas del cuestionario estudiantil.');
      return;
    }

    const situacionValida = FILTRO_VALIDACION_ESTUDIANTE.preguntaSituacional.opciones.find(
      (o) => o.id === respuestaSituacion
    )?.esEstudiante;

    const intencionValida = FILTRO_VALIDACION_ESTUDIANTE.preguntaIntencion.opciones.find(
      (o) => o.id === respuestaIntencion
    )?.esValido;

    if (!situacionValida || !intencionValida) {
      setIsBlocked(true);
      return;
    }

    if (!compromisoAceptado) {
      setErrorMessage('Debes aceptar el compromiso de respeto mutuo y confidencialidad entre estudiantes.');
      return;
    }

    const result = completeStudentOnboardingJS({
      currentStudent,
      nivel,
    });

    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    onAuthenticated(result.user);
  };

  // Handle Login backed purely by JS authService (salted hash + session token)
  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMessage('');

    const result = loginStudentJS({
      alias: loginAlias,
      password: loginPassword,
    });

    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    onAuthenticated(result.user);
  };

  if (isBlocked) {
    return (
      <div className="gatekeeper-overlay">
        <div className="gatekeeper-blocked-card">
          <div className="blocked-shield-icon">🛡️</div>
          <h2 className="blocked-title">Espacio Restringido Exclusivo para Estudiantes</h2>
          <p className="blocked-text">
            TVI (Tu Voz Importa) es un <strong>entorno protegido de confidencialidad y escucha activa</strong> diseñado exclusivamente para estudiantes de secundaria y educación superior.
          </p>
          <div className="blocked-note">
            <p>
              Para resguardar el bienestar emocional de las y los estudiantes y evitar juicios externos, el acceso a esta plataforma queda restringido.
            </p>
          </div>
          <button
            onClick={() => {
              setIsBlocked(false);
              setNivel('');
              setRespuestaSituacion('');
              setRespuestaIntencion('');
              setCompromisoAceptado(false);
            }}
            className="btn-retry-gatekeeper"
          >
            ← Volver a responder el cuestionario
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="gatekeeper-overlay">
      <div className="gatekeeper-modal-card">
        {/* Brand Banner */}
        <div className="gatekeeper-header">
          <div className="gate-brand-row">
            <div className="gate-logo-mark" aria-hidden="true">
              <svg viewBox="0 0 36 36" width="28" height="28" fill="none">
                <path
                  d="M6 12C11 10 15 11.5 18 14C21 11.5 25 10 30 12V26C25 24 21 25.5 18 28C15 25.5 11 24 6 26V12Z"
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path d="M18 14V28" stroke="#ffffff" strokeWidth="2" />
                <path d="M18 11C18 7.5 21 5 24.5 5C24.5 8.5 22 11 18 11Z" stroke="#a7d7c5" strokeWidth="1.8" />
              </svg>
            </div>
            <div>
              <h1 className="gate-app-name">TVI • Tu Voz Importa</h1>
              <p className="gate-subtitle">Plataforma Estudiantil de Igualdad y Convivencia Escolar</p>
            </div>
          </div>
          <div className="gate-security-pill">
            <span>Acceso Verificado en JavaScript • Sesión Local Protegida</span>
          </div>
        </div>

        {/* Tab switcher only shown before account is created/logged in */}
        {!isOnboardingStep && (
          <div className="gate-tabs-row">
            <button
              type="button"
              className={`gate-tab-btn ${tab === 'login' ? 'active-gate-tab' : ''}`}
              onClick={() => { setTab('login'); setErrorMessage(''); }}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              className={`gate-tab-btn ${tab === 'registro' ? 'active-gate-tab' : ''}`}
              onClick={() => { setTab('registro'); setErrorMessage(''); }}
            >
              Crear Cuenta Fácil
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="gate-error-banner">
            <span>{errorMessage}</span>
          </div>
        )}

        {isOnboardingStep ? (
          <form onSubmit={handleCompleteOnboarding} className="gate-form-flow">
            <div className="gate-intro-notice">
              <p>
                <strong>¡Hola {currentStudent.avatar} {currentStudent.alias}!</strong> Tu cuenta ya fue creada. Responde este breve cuestionario <strong>una única vez</strong> antes de ingresar para proteger el espacio estudiantil.
              </p>
            </div>

            {/* 1. Nivel académico */}
            <div className="gate-field-group">
              <label className="gate-field-label">
                1. ¿Cuál es tu nivel académico actual? <span className="req">*</span>
              </label>
              <div className="gate-radio-options">
                {FILTRO_VALIDACION_ESTUDIANTE.nivelesValidos.map((n) => (
                  <label key={n.id} className={`gate-radio-card ${nivel === n.id ? 'radio-selected' : ''}`}>
                    <input
                      type="radio"
                      name="nivel"
                      value={n.id}
                      checked={nivel === n.id}
                      onChange={(e) => setNivel(e.target.value)}
                    />
                    <span className="radio-label-text">{n.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* 2. Pregunta contextual */}
            <div className="gate-field-group">
              <label className="gate-field-label">
                2. {FILTRO_VALIDACION_ESTUDIANTE.preguntaSituacional.pregunta} <span className="req">*</span>
              </label>
              <div className="gate-radio-options">
                {FILTRO_VALIDACION_ESTUDIANTE.preguntaSituacional.opciones.map((op) => (
                  <label key={op.id} className={`gate-radio-card ${respuestaSituacion === op.id ? 'radio-selected' : ''}`}>
                    <input
                      type="radio"
                      name="situacion"
                      value={op.id}
                      checked={respuestaSituacion === op.id}
                      onChange={(e) => setRespuestaSituacion(e.target.value)}
                    />
                    <span className="radio-label-text">{op.texto}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* 3. Pregunta de Intención */}
            <div className="gate-field-group">
              <label className="gate-field-label">
                3. {FILTRO_VALIDACION_ESTUDIANTE.preguntaIntencion.pregunta} <span className="req">*</span>
              </label>
              <div className="gate-radio-options">
                {FILTRO_VALIDACION_ESTUDIANTE.preguntaIntencion.opciones.map((op) => (
                  <label key={op.id} className={`gate-radio-card ${respuestaIntencion === op.id ? 'radio-selected' : ''}`}>
                    <input
                      type="radio"
                      name="intencion"
                      value={op.id}
                      checked={respuestaIntencion === op.id}
                      onChange={(e) => setRespuestaIntencion(e.target.value)}
                    />
                    <span className="radio-label-text">{op.texto}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Compromiso */}
            <div className="gate-compromiso-box">
              <label className="compromiso-check-label">
                <input
                  type="checkbox"
                  checked={compromisoAceptado}
                  onChange={(e) => setCompromisoAceptado(e.target.checked)}
                />
                <span>
                  <strong>Compromiso Estudiantil TVI:</strong> Prometo utilizar este espacio con respeto mutuo, sin burlarme de las experiencias ajenas y cuidando la confidencialidad de la comunidad.
                </span>
              </label>
            </div>

            <button type="submit" className="btn-gate-submit">
              Completar Cuestionario y Entrar
            </button>

            {onLogout && (
              <button
                type="button"
                className="btn-gate-secondary-link"
                onClick={onLogout}
              >
                Usar otra cuenta o regresar al inicio
              </button>
            )}
          </form>
        ) : tab === 'login' ? (
          <form onSubmit={handleLogin} className="gate-form-flow">
            <div className="gate-intro-notice">
              <p>
                Ingresa con tu <strong>alias estudiantil</strong> y contraseña para acceder al portal, la encuesta diagnóstica y el Muro de Voces.
              </p>
              <p className="gate-demo-hint">
                Cuenta de acceso rápido (JS): alias <code>EstudianteTVI</code> • clave <code>1234</code>
              </p>
            </div>

            <div className="gate-input-box">
              <label className="gate-field-label" htmlFor="login-alias">Alias estudiantil</label>
              <input
                id="login-alias"
                type="text"
                placeholder="Ingresa tu alias registrado"
                value={loginAlias}
                onChange={(e) => setLoginAlias(e.target.value)}
                className="gate-text-input"
                required
              />
            </div>

            <div className="gate-input-box">
              <label className="gate-field-label" htmlFor="login-password">Contraseña</label>
              <input
                id="login-password"
                type="password"
                placeholder="Ingresa tu contraseña"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="gate-text-input"
                required
              />
            </div>

            <button type="submit" className="btn-gate-submit">
              Iniciar Sesión
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="gate-form-flow">
            <div className="gate-intro-notice">
              <p>
                <strong>Registro rápido:</strong> Crea tu cuenta en segundos solo con un alias, contraseña y un ícono. Luego responderás un breve cuestionario una sola vez.
              </p>
            </div>

            {/* Alias y Clave */}
            <div className="gate-credentials-grid">
              <div className="gate-input-box">
                <label className="gate-field-label" htmlFor="reg-alias">Alias o pseudónimo <span className="req">*</span></label>
                <input
                  id="reg-alias"
                  type="text"
                  placeholder="Ej: Voz3ro, AlmaLibre"
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  maxLength={24}
                  className="gate-text-input"
                  required
                />
                <span className="gate-hint">Protege tu identidad real dentro del muro.</span>
              </div>

              <div className="gate-input-box">
                <label className="gate-field-label" htmlFor="reg-password">Contraseña personal <span className="req">*</span></label>
                <input
                  id="reg-password"
                  type="password"
                  placeholder="Mínimo 4 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="gate-text-input"
                  required
                />
                <span className="gate-hint">Almacenada con hash seguro en JS.</span>
              </div>
            </div>

            {/* Avatar Selector */}
            <div className="gate-field-group">
              <label className="gate-field-label">Elige un ícono identificador:</label>
              <div className="gate-avatars-row">
                {avatares.map((av) => (
                  <button
                    key={av}
                    type="button"
                    className={`gate-avatar-btn ${selectedAvatar === av ? 'avatar-active' : ''}`}
                    onClick={() => setSelectedAvatar(av)}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-gate-submit">
              Crear Cuenta y Continuar
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
