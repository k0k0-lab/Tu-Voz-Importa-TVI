import React, { useState, useEffect, useRef, useCallback } from 'react';
import CloudCursor from './components/CloudCursor';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PanoramaEstudiantil from './components/PanoramaEstudiantil';
import IgualdadSecundaria from './components/IgualdadSecundaria';
import AmbitoEscolar from './components/AmbitoEscolar';
import MitosVerdades from './components/MitosVerdades';
import MuroAnonimo from './components/MuroAnonimo';
import EncuestaEscolar from './components/EncuestaEscolar';
import ConclusionSection from './components/ConclusionSection';
import Footer from './components/Footer';
import NubiCompanionModal from './components/NubiCompanionModal';
import PerfilModal from './components/PerfilModal';
import StudentGatekeeper from './components/StudentGatekeeper';
import SectionSkeleton from './components/SectionSkeleton';
import ToastHub from './components/ToastHub';
import { getActiveStudentSession, logoutStudentJS } from './services/authService';
import './App.css';

const LAYOUT_SECTIONS = [
  { id: 'inicio', label: 'Inicio', skeleton: 'hero', subtitle: 'Iniciativa estudiantil y propósito' },
  { id: 'panorama', label: 'Panorama', skeleton: 'cards', subtitle: 'Indicadores clave de escucha escolar' },
  { id: 'igualdad-secundaria', label: 'Secundaria', skeleton: 'cards', subtitle: 'Por qué fomentar la igualdad en secundaria' },
  { id: 'ambito-escolar', label: 'Escuela', skeleton: 'cards', subtitle: 'Pilares y casos cotidianos en el colegio' },
  { id: 'mitos-verdades', label: 'Mitos', skeleton: 'cards', subtitle: 'Desmontando prejuicios con evidencia' },
  { id: 'muro-anonimo', label: 'Muro', skeleton: 'wall', subtitle: 'Voces estudiantiles anónimas' },
  { id: 'encuesta', label: 'Encuesta', skeleton: 'split', subtitle: 'Diagnóstico interactivo con semáforo' },
  { id: 'conclusion', label: 'Conclusión', skeleton: 'split', subtitle: 'Síntesis y compromiso educativo' },
];

function resolveSectionFromHash() {
  if (typeof window === 'undefined') return 'inicio';
  const rawHash = window.location.hash.replace('#', '');
  return LAYOUT_SECTIONS.some((s) => s.id === rawHash) ? rawHash : 'inicio';
}

export default function App() {
  const [cursorEnabled, setCursorEnabled] = useState(true);
  const [isNubiOpen, setIsNubiOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(() => getActiveStudentSession());

  const [activeSection, setActiveSection] = useState(() => resolveSectionFromHash());
  const [isLoadingSection, setIsLoadingSection] = useState(false);
  const [toasts, setToasts] = useState([]);
  const activeSectionRef = useRef(activeSection);

  useEffect(() => {
    activeSectionRef.current = activeSection;
  }, [activeSection]);

  const pushToast = useCallback((title, message = '', type = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Safely resolve skeleton state after brief shimmer; never gets cancelled by unrelated re-renders
  useEffect(() => {
    if (!isLoadingSection) return undefined;
    const timer = setTimeout(() => {
      setIsLoadingSection(false);
    }, 320);
    return () => clearTimeout(timer);
  }, [isLoadingSection, activeSection]);

  const navigateTo = useCallback(
    (sectionId, { silent = false } = {}) => {
      const target = LAYOUT_SECTIONS.find((s) => s.id === sectionId);
      if (!target) return;

      if (sectionId === activeSectionRef.current) {
        setIsLoadingSection(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setActiveSection(sectionId);
      setIsLoadingSection(true);
      if (window.location.hash !== `#${sectionId}`) {
        window.history.replaceState(null, '', `#${sectionId}`);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (!silent) {
        pushToast(`Sección: ${target.label}`, target.subtitle, 'info');
      }
    },
    [pushToast]
  );

  // Sync browser back/forward hash changes cleanly
  useEffect(() => {
    const onHashChange = () => {
      const next = resolveSectionFromHash();
      if (next !== activeSectionRef.current) {
        navigateTo(next, { silent: true });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [navigateTo]);

  const handleAuthenticated = (student) => {
    setIsLoadingSection(false);
    setCurrentStudent(student);
    setActiveSection('inicio');
    if (student.onboardingCompleted === false) {
      pushToast(
        `¡Cuenta creada, ${student.alias}!`,
        'Completa este breve cuestionario una sola vez para entrar.',
        'info'
      );
    } else {
      pushToast(`Bienvenidx, ${student.alias}`, 'Acceso estudiantil verificado en JS.', 'success');
    }
  };

  const handleSwitchGatekeeperAccount = () => {
    logoutStudentJS();
    setIsProfileOpen(false);
    setIsLoadingSection(false);
    setCurrentStudent(null);
  };

  const handleUpdateStudent = (updatedStudent) => {
    setCurrentStudent(updatedStudent);
    pushToast('Perfil actualizado', `Cambios guardados para ${updatedStudent.alias}.`, 'success');
  };

  const handleLogout = () => {
    if (window.confirm('¿Seguro que deseas salir del espacio protegido? Tu cuenta y alias siguen guardados para cuando vuelvas a iniciar sesión.')) {
      logoutStudentJS();
      setIsProfileOpen(false);
      setIsLoadingSection(false);
      setCurrentStudent(null);
    }
  };

  const handleToggleCursor = () => {
    setCursorEnabled((prev) => {
      const next = !prev;
      pushToast(
        next ? 'Puntero Hojita activado' : 'Puntero Hojita desactivado',
        next ? 'La mascota hoja sigue tu cursor sin lag.' : 'Has vuelto al cursor estándar.',
        'info'
      );
      return next;
    });
  };

  const handleToggleNubi = () => setIsNubiOpen((prev) => !prev);
  const handleOpenNubi = () => setIsNubiOpen(true);
  const handleCloseNubi = () => setIsNubiOpen(false);

  if (!currentStudent || currentStudent.onboardingCompleted === false) {
    return (
      <div className="tvi-app-root tvi-network-bg">
        <CloudCursor enabled={cursorEnabled} />
        <StudentGatekeeper
          currentStudent={currentStudent}
          onAuthenticated={handleAuthenticated}
          onLogout={handleSwitchGatekeeperAccount}
        />
        <ToastHub toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  const currentMeta = LAYOUT_SECTIONS.find((s) => s.id === activeSection) || LAYOUT_SECTIONS[0];
  const currentIdx = LAYOUT_SECTIONS.findIndex((s) => s.id === activeSection);
  const prevLayout = currentIdx > 0 ? LAYOUT_SECTIONS[currentIdx - 1] : null;
  const nextLayout = currentIdx < LAYOUT_SECTIONS.length - 1 ? LAYOUT_SECTIONS[currentIdx + 1] : null;

  const renderLayoutById = (sectionId) => {
    switch (sectionId) {
      case 'inicio':
        return (
          <Hero
            onStartSurvey={() => navigateTo('encuesta')}
            onOpenWall={() => navigateTo('muro-anonimo')}
            onMeetNubi={handleOpenNubi}
          />
        );
      case 'panorama':
        return <PanoramaEstudiantil />;
      case 'igualdad-secundaria':
        return <IgualdadSecundaria />;
      case 'ambito-escolar':
        return <AmbitoEscolar />;
      case 'mitos-verdades':
        return <MitosVerdades />;
      case 'muro-anonimo':
        return (
          <MuroAnonimo
            currentStudent={currentStudent}
            onNotify={pushToast}
          />
        );
      case 'encuesta':
        return (
          <EncuestaEscolar
            onGoHome={() => navigateTo('inicio')}
            onNotify={pushToast}
          />
        );
      case 'conclusion':
        return <ConclusionSection />;
      default:
        return null;
    }
  };

  return (
    <div className={`tvi-app-root tvi-has-fixed-nav tvi-network-bg ${cursorEnabled ? 'custom-cloud-cursor-active' : ''}`}>
      {/* Dynamic Leaf Cursor & Particle System */}
      <CloudCursor enabled={cursorEnabled} key={`cursor-${cursorEnabled}`} />

      {/* Always-Fixed Sage-Petrol Navigation Header */}
      <Navbar
        sections={LAYOUT_SECTIONS}
        activeSection={activeSection}
        onNavigate={navigateTo}
        cursorEnabled={cursorEnabled}
        onToggleCursor={handleToggleCursor}
        onTriggerNubi={handleOpenNubi}
        onOpenProfile={() => setIsProfileOpen(true)}
        currentStudent={currentStudent}
      />

      {/* Interactive Layout Stage */}
      <main className="main-content-flow layout-shell-main">
        {/* Subtle Layout Breadcrumb / Progress Indicator */}
        <div className="layout-stage-bar">
          <div className="layout-breadcrumb">
            <span className="breadcrumb-root">TVI</span>
            <span className="breadcrumb-sep">/</span>
            <strong className="breadcrumb-current">{currentMeta.label}</strong>
          </div>
          <div className="layout-step-pills" role="tablist" aria-label="Navegación rápida de vistas">
            {LAYOUT_SECTIONS.map((sec, idx) => (
              <button
                key={sec.id}
                type="button"
                role="tab"
                aria-selected={sec.id === activeSection}
                onClick={() => navigateTo(sec.id)}
                className={`layout-dot-pill ${sec.id === activeSection ? 'active' : ''}`}
                title={`${idx + 1}. ${sec.label}`}
              >
                <span>{sec.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Animated Layout Content + Shimmering Skeleton Loader (preserves all content & state) */}
        <div className="layout-viewport">
          {isLoadingSection && <SectionSkeleton variant={currentMeta.skeleton} />}
          {LAYOUT_SECTIONS.map((sec) => {
            const shouldShow = sec.id === activeSection && !isLoadingSection;
            return (
              <div
                key={sec.id}
                className={shouldShow ? 'layout-view-enter' : 'layout-panel-hidden'}
                aria-hidden={!shouldShow}
              >
                {renderLayoutById(sec.id)}
              </div>
            );
          })}
        </div>

        {/* Previous / Next Layout Stepper Controls */}
        <div className="layout-pagination-bar">
          {prevLayout ? (
            <button
              type="button"
              onClick={() => navigateTo(prevLayout.id)}
              className="btn-layout-nav btn-layout-prev"
            >
              <span>← Anterior:</span>
              <strong>{prevLayout.label}</strong>
            </button>
          ) : (
            <div />
          )}

          <span className="layout-counter-badge">
            Vista {currentIdx + 1} de {LAYOUT_SECTIONS.length}
          </span>

          {nextLayout ? (
            <button
              type="button"
              onClick={() => navigateTo(nextLayout.id)}
              className="btn-layout-nav btn-layout-next"
            >
              <span>Siguiente:</span>
              <strong>{nextLayout.label} →</strong>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateTo('inicio')}
              className="btn-layout-nav btn-layout-next"
            >
              <span>Volver al</span>
              <strong>Inicio ↺</strong>
            </button>
          )}
        </div>
      </main>

      {/* Footer with custom background */}
      <Footer onNavigate={navigateTo} />

      {/* Interactive Hojita Assistant Modal */}
      <NubiCompanionModal
        isOpen={isNubiOpen}
        onToggle={handleToggleNubi}
        onClose={handleCloseNubi}
        onGoToSurvey={() => {
          handleCloseNubi();
          navigateTo('encuesta');
        }}
      />

      {/* Student Profile Modal */}
      <PerfilModal
        key={currentStudent.id || currentStudent.alias}
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        currentStudent={currentStudent}
        onUpdateStudent={handleUpdateStudent}
        onLogout={handleLogout}
      />

      {/* Dynamic Toast Notification Hub */}
      <ToastHub toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
