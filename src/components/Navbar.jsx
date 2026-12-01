import React, { useState } from 'react';

export default function Navbar({
  sections = [],
  activeSection = 'inicio',
  onNavigate,
  cursorEnabled,
  onToggleCursor,
  onTriggerNubi,
  onOpenProfile,
  currentStudent,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSectionSelect = (e, sectionId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (onNavigate) onNavigate(sectionId);
  };

  return (
    <header className="navbar-container">
      <div className="navbar-content">
        {/* Brand / Minimalist Open Book + Leaf Logo */}
        <a
          href="#inicio"
          onClick={(e) => handleSectionSelect(e, 'inicio')}
          className="brand-link"
          aria-label="TVI - Inicio"
        >
          <div className="brand-logo-svg" aria-hidden="true">
            <svg viewBox="0 0 40 36" width="34" height="30" fill="none">
              <path
                d="M4 13C10 10.5 15 12 19 15C23 12 28 10.5 34 13V28C28 25.5 23 27 19 30C15 27 10 25.5 4 28V13Z"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M19 15V30" stroke="#ffffff" strokeWidth="1.8" />
              <path d="M19 12C15 11.5 13 8.5 14 5C17.5 5.5 19.5 8 19 12Z" stroke="#ffffff" strokeWidth="1.7" />
              <path d="M19 12C23 11.5 25 8.5 24 5C20.5 5.5 18.5 8 19 12Z" stroke="#ffffff" strokeWidth="1.7" />
            </svg>
          </div>
          <div className="brand-text-block">
            <span className="brand-title">TVI</span>
            <span className="brand-sub">TU VOZ IMPORTA</span>
          </div>
        </a>

        {/* Centered Desktop Layout Links */}
        <nav className="desktop-nav" aria-label="Navegación principal">
          {sections
            .filter((s) => s.id !== 'inicio')
            .map((sec) => {
              const isActive = activeSection === sec.id;
              const isHighlight = sec.id === 'encuesta';
              return (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={(e) => handleSectionSelect(e, sec.id)}
                  className={`nav-item ${isHighlight ? 'nav-item-highlight' : ''} ${isActive ? 'active-nav' : ''}`}
                >
                  {sec.label}
                </a>
              );
            })}
        </nav>

        {/* Action Controls */}
        <div className="navbar-actions">
          {/* Perfil Button in Menu */}
          {currentStudent && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="btn-profile-nav"
              title={`Perfil de ${currentStudent.alias}`}
              aria-label="Abrir configuración de perfil"
            >
              {currentStudent.avatarImage ? (
                <img
                  src={currentStudent.avatarImage}
                  alt={currentStudent.alias}
                  className="nav-profile-thumb"
                />
              ) : (
                <span className="nav-profile-emoji">{currentStudent.avatar || '🎓'}</span>
              )}
              <span className="btn-profile-label">Perfil</span>
            </button>
          )}

          {/* Hojita Interaction Trigger */}
          <button
            onClick={onTriggerNubi}
            className="btn-mascot-nav"
            title="Consultar al asistente Hojita"
            aria-label="Abrir asistente Hojita"
          >
            <span className="mascot-emoji">🍃</span>
            <span className="btn-nubi-nav-text">Ayuda</span>
          </button>

          {/* Cursor Toggle (Desktop only) */}
          <button
            onClick={onToggleCursor}
            className={`btn-cursor-toggle ${cursorEnabled ? 'active' : ''} desktop-only-control`}
            title={cursorEnabled ? 'Desactivar puntero hoja' : 'Activar puntero hoja'}
            aria-label="Alternar puntero hoja"
          >
            <span>{cursorEnabled ? 'Hoja: On' : 'Hoja: Off'}</span>
          </button>

          {/* Hamburger Menu Button for Mobile */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-toggle"
            aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          >
            <span className="hamburger-icon">{mobileMenuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer / Dropdown Menu */}
      {mobileMenuOpen && (
        <nav className="mobile-dropdown-menu" aria-label="Menú móvil">
          {currentStudent && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenProfile();
              }}
              className="mobile-student-banner mobile-profile-btn"
            >
              {currentStudent.avatarImage ? (
                <img
                  src={currentStudent.avatarImage}
                  alt={currentStudent.alias}
                  className="mobile-profile-thumb"
                />
              ) : (
                <span className="mobile-profile-emoji">{currentStudent.avatar || '🎓'}</span>
              )}
              <div>
                <strong>{currentStudent.alias}</strong>
                <span>Editar perfil, foto, clave o cerrar sesión</span>
              </div>
              <span className="mobile-profile-action">Perfil ➜</span>
            </button>
          )}

          {sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              onClick={(e) => handleSectionSelect(e, sec.id)}
              className={`mobile-nav-link ${sec.id === 'encuesta' ? 'mobile-highlight-link' : ''} ${activeSection === sec.id ? 'mobile-active-link' : ''}`}
            >
              {sec.label}
            </a>
          ))}

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onTriggerNubi();
            }}
            className="mobile-nav-link mobile-nubi-link"
          >
            <span>🍃</span> Consultar a Hojita
          </button>
        </nav>
      )}
    </header>
  );
}
