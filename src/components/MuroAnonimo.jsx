import React, { useState, useEffect } from 'react';
import { EXPERIENCIAS_INICIALES } from '../data/tviData';

export default function MuroAnonimo({ currentStudent, onNotify }) {
  const [posts, setPosts] = useState([]);
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [nuevoTexto, setNuevoTexto] = useState('');
  const [nuevaCategoria, setNuevaCategoria] = useState('Libertad de Opinión');
  const [publicarAnonimoTotal, setPublicarAnonimoTotal] = useState(false);
  const [showPublishConfirm, setShowPublishConfirm] = useState(false);
  const [formError, setFormError] = useState('');
  const [successToast, setSuccessToast] = useState(false);

  const categorias = [
    'Todas',
    'Libertad de Opinión',
    'Equidad en Equipos',
    'Burlas y Micro-acoso',
    'Red de Apoyo y Esperanza',
    'Desahogo Escolar'
  ];

  // Load from localStorage or defaults
  useEffect(() => {
    const saved = localStorage.getItem('tvi_student_posts');
    if (saved) {
      try {
        setPosts(JSON.parse(saved));
      } catch (e) {
        setPosts(EXPERIENCIAS_INICIALES);
      }
    } else {
      setPosts(EXPERIENCIAS_INICIALES);
      localStorage.setItem('tvi_student_posts', JSON.stringify(EXPERIENCIAS_INICIALES));
    }
  }, []);

  // Step 1: Validate and ask Reddit-style confirmation before publishing
  const handleRequestPublish = (e) => {
    e.preventDefault();
    setFormError('');

    if (!nuevoTexto.trim() || nuevoTexto.trim().length < 10) {
      setFormError('Por favor escribe al menos 10 caracteres para que tu mensaje sea claro y transmita tu vivencia.');
      return;
    }

    setShowPublishConfirm(true);
  };

  // Step 2: Confirm and publish story to Muro
  const handleConfirmPublish = () => {
    const newPost = {
      id: Date.now(),
      alias: publicarAnonimoTotal ? 'Compañerx Anónimx' : (currentStudent?.alias || 'Estudiante Anónimx'),
      avatar: publicarAnonimoTotal ? '🕊️' : (currentStudent?.avatar || '🎓'),
      avatarImage: publicarAnonimoTotal ? '' : (currentStudent?.avatarImage || ''),
      categoria: nuevaCategoria,
      tiempo: 'Hace un momento',
      texto: nuevoTexto.trim(),
      apoyos: 1,
      abrazos: 1
    };

    const updatedPosts = [newPost, ...posts];
    setPosts(updatedPosts);
    localStorage.setItem('tvi_student_posts', JSON.stringify(updatedPosts));

    setNuevoTexto('');
    setShowPublishConfirm(false);
    setSuccessToast(true);
    setTimeout(() => setSuccessToast(false), 3500);

    if (onNotify) {
      onNotify('Historia publicada', 'Tu relato ya está visible en el Muro de Voces.', 'success');
    }
  };

  const handleReaction = (postId, tipo) => {
    const updated = posts.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          [tipo]: (p[tipo] || 0) + 1
        };
      }
      return p;
    });
    setPosts(updated);
    localStorage.setItem('tvi_student_posts', JSON.stringify(updated));
  };

  const postsFiltrados = filtroCategoria === 'Todas'
    ? posts
    : posts.filter((p) => p.categoria === filtroCategoria);

  const previewAlias = publicarAnonimoTotal ? 'Compañerx Anónimx' : (currentStudent?.alias || 'Estudiante Anónimx');

  return (
    <section id="muro-anonimo" className="muro-section">
      <div className="section-header-center">
        <span className="category-tag-indigo">COMUNIDAD PROTEGIDA</span>
        <h2 className="section-main-title">Muro de Voces Estudiantiles</h2>
        <p className="section-subtitle">
          Un espacio confidencial y respetuoso donde expresar lo que vives en tu entorno escolar.
          Aquí tu experiencia es escuchada sin juicios ni burlas.
        </p>
      </div>

      {/* Post Creation Box */}
      <div className="muro-create-card">
        <div className="muro-card-top-header">
          <div className="user-author-badge">
            {!publicarAnonimoTotal && currentStudent?.avatarImage ? (
              <img
                src={currentStudent.avatarImage}
                alt={currentStudent.alias}
                className="user-author-avatar-img"
              />
            ) : (
              <span className="user-author-avatar">
                {publicarAnonimoTotal ? '🕊️' : (currentStudent?.avatar || '🎓')}
              </span>
            )}
            <div className="user-author-info">
              <strong>{previewAlias}</strong>
              <span>Estudiante verificadx • Publicación segura</span>
            </div>
          </div>
          <span className="safe-shield-tag">Espacio Seguro</span>
        </div>

        <form onSubmit={handleRequestPublish} className="muro-form">
          <textarea
            className="muro-textarea"
            placeholder="¿Qué has vivido en el aula, recreo o trabajos en equipo? ¿Cómo te sientes respecto a la igualdad en tu colegio? Comparte tu historia con libertad..."
            value={nuevoTexto}
            onChange={(e) => {
              setNuevoTexto(e.target.value);
              if (formError) setFormError('');
            }}
            maxLength={350}
            rows={3}
            required
          />

          {formError && <div className="muro-form-error">{formError}</div>}

          <div className="muro-form-controls">
            <div className="muro-controls-left">
              {/* Category selector */}
              <select
                className="muro-select-category"
                value={nuevaCategoria}
                onChange={(e) => setNuevaCategoria(e.target.value)}
              >
                {categorias.filter(c => c !== 'Todas').map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              {/* Anonymity toggle */}
              <label className="muro-anonymous-toggle">
                <input
                  type="checkbox"
                  checked={publicarAnonimoTotal}
                  onChange={(e) => setPublicarAnonimoTotal(e.target.checked)}
                />
                <span>Ocultar mi alias (100% Anónimo)</span>
              </label>
            </div>

            <div className="muro-controls-right">
              <span className="muro-char-count">{350 - nuevoTexto.length} caracteres</span>
              <button type="submit" className="btn-publish-post">
                Publicar historia
              </button>
            </div>
          </div>

          {successToast && (
            <div className="muro-success-toast">
              Tu historia ha sido publicada en el muro. Gracias por compartir con respeto y valentía.
            </div>
          )}
        </form>
      </div>

      {/* Reddit-Style Confirmation Modal before publishing */}
      {showPublishConfirm && (
        <div
          className="reddit-confirm-backdrop"
          onClick={() => setShowPublishConfirm(false)}
          role="presentation"
        >
          <div
            className="reddit-confirm-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reddit-confirm-title"
          >
            <div className="reddit-confirm-header">
              <div>
                <span className="reddit-community-tag">m/MuroDeVoces • TVI</span>
                <h3 id="reddit-confirm-title">¿Estás seguro de publicar tu historia?</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPublishConfirm(false)}
                className="reddit-close-btn"
                aria-label="Cerrar confirmación"
              >
                ✕
              </button>
            </div>

            <div className="reddit-confirm-body">
              <p className="reddit-confirm-subtitle">
                Revisa cómo se verá tu publicación antes de enviarla al muro:
              </p>

              {/* Post Preview Card (Reddit style) */}
              <div className="reddit-preview-card">
                <div className="reddit-preview-meta">
                  <span>
                    Publicado por <strong>{previewAlias}</strong>
                  </span>
                  <span className="reddit-preview-flair">{nuevaCategoria}</span>
                </div>
                <p className="reddit-preview-text">{nuevoTexto.trim()}</p>
              </div>

              {/* Community Rules Checklist */}
              <div className="reddit-rules-box">
                <strong>Antes de publicar, confirma que:</strong>
                <ul>
                  <li>Tu relato es respetuoso y no incluye nombres reales de terceros ni datos personales sensibles.</li>
                  <li>Entiendes que la publicación aparecerá en el Muro de Voces para la comunidad estudiantil verificada.</li>
                </ul>
              </div>
            </div>

            <div className="reddit-confirm-footer">
              <button
                type="button"
                onClick={() => setShowPublishConfirm(false)}
                className="btn-reddit-cancel"
              >
                Volver a editar
              </button>
              <button
                type="button"
                onClick={handleConfirmPublish}
                className="btn-reddit-publish"
              >
                Sí, publicar historia
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Filter Chips */}
      <div className="muro-filters-bar">
        <span className="filter-label">Filtrar por:</span>
        <div className="filter-chips-list">
          {categorias.map((cat) => (
            <button
              key={cat}
              className={`filter-chip-btn ${filtroCategoria === cat ? 'active-filter' : ''}`}
              onClick={() => setFiltroCategoria(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Grid */}
      <div className="muro-posts-grid">
        {postsFiltrados.length === 0 ? (
          <div className="muro-empty-state">
            <span>🌱</span>
            <p>Aún no hay publicaciones en esta categoría. ¡Sé la primera voz en compartir!</p>
          </div>
        ) : (
          postsFiltrados.map((post) => (
            <div key={post.id} className="muro-post-card">
              <div className="post-header">
                <div className="post-author-data">
                  {post.avatarImage ? (
                    <img src={post.avatarImage} alt={post.alias} className="post-avatar-img" />
                  ) : (
                    <span className="post-avatar">{post.avatar}</span>
                  )}
                  <div>
                    <h4 className="post-alias">{post.alias}</h4>
                    <span className="post-time">{post.tiempo}</span>
                  </div>
                </div>
                <span className="post-category-badge">{post.categoria}</span>
              </div>

              <p className="post-body-text">{post.texto}</p>

              <div className="post-footer-actions">
                <button
                  onClick={() => handleReaction(post.id, 'apoyos')}
                  className="btn-reaction"
                  title="Demuestra que le escuchas y apoyas"
                >
                  <span>🤍 Te escucho</span>
                  <strong>{post.apoyos || 0}</strong>
                </button>

                <button
                  onClick={() => handleReaction(post.id, 'abrazos')}
                  className="btn-reaction"
                  title="Manda un abrazo de apoyo virtual"
                >
                  <span>🫂 No estás solx</span>
                  <strong>{post.abrazos || 0}</strong>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="muro-disclaimer-card">
        <span>🔒 <strong>Regla de TVI:</strong> Las vivencias compartidas son confidenciales. La empatía y el respaldo mutuo fortalecen la convivencia escolar.</span>
      </div>
    </section>
  );
}
