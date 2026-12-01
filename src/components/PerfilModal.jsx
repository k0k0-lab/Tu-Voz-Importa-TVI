import React, { useState, useRef } from 'react';
import { updateStudentProfileJS } from '../services/authService';

const PRESET_AVATARS = ['🎓', '🍃', '🔬', '🎨', '📚', '🛡️', '🌱', '🕊️'];

export default function PerfilModal({ isOpen, onClose, currentStudent, onUpdateStudent, onLogout }) {
  const [alias, setAlias] = useState(currentStudent?.alias || '');
  const [selectedAvatar, setSelectedAvatar] = useState(currentStudent?.avatar || '🎓');
  const [avatarImage, setAvatarImage] = useState(currentStudent?.avatarImage || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const fileInputRef = useRef(null);

  if (!isOpen || !currentStudent) return null;

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Por favor selecciona un archivo de imagen válido (JPG, PNG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 240;
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.84);
        setAvatarImage(compressedDataUrl);
        setErrorMsg('');
      };
      img.src = loadEvent.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const wantsPasswordChange = newPassword.trim().length > 0 || confirmPassword.trim().length > 0;
    if (wantsPasswordChange && newPassword.trim() !== confirmPassword.trim()) {
      setErrorMsg('La confirmación de la nueva contraseña no coincide.');
      return;
    }

    const result = updateStudentProfileJS({
      currentStudent,
      newAlias: alias,
      newAvatar: selectedAvatar,
      newAvatarImage: avatarImage || '',
      currentPassword,
      newPassword: wantsPasswordChange ? newPassword : '',
    });

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    onUpdateStudent(result.user);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSuccessMsg('Tu perfil fue actualizado correctamente.');
  };

  return (
    <div className="perfil-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="perfil-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="perfil-modal-title"
      >
        <div className="perfil-modal-header">
          <div>
            <span className="perfil-eyebrow">CUENTA ESTUDIANTIL</span>
            <h3 id="perfil-modal-title">Mi Perfil</h3>
          </div>
          <button type="button" onClick={onClose} className="perfil-close-btn" aria-label="Cerrar perfil">
            ✕
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="perfil-modal-body">
          {errorMsg && <div className="perfil-alert-error">{errorMsg}</div>}
          {successMsg && <div className="perfil-alert-success">{successMsg}</div>}

          {/* Foto de Perfil Section */}
          <div className="perfil-photo-section">
            <div className="perfil-avatar-preview">
              {avatarImage ? (
                <img src={avatarImage} alt={alias || currentStudent.alias} className="perfil-preview-img" />
              ) : (
                <span className="perfil-preview-emoji">{selectedAvatar}</span>
              )}
            </div>

            <div className="perfil-photo-controls">
              <strong>Foto de perfil</strong>
              <p>Sube una imagen desde tu dispositivo o elige un ícono identificador.</p>
              <div className="perfil-photo-btns">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="perfil-file-hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-perfil-upload"
                >
                  Subir foto
                </button>
                {avatarImage && (
                  <button
                    type="button"
                    onClick={() => setAvatarImage('')}
                    className="btn-perfil-remove-photo"
                  >
                    Usar ícono
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Preset Icons */}
          <div className="perfil-field-group">
            <label className="perfil-label">Ícono alternativo</label>
            <div className="perfil-icons-row">
              {PRESET_AVATARS.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => {
                    setSelectedAvatar(av);
                    setAvatarImage('');
                  }}
                  className={`perfil-icon-btn ${!avatarImage && selectedAvatar === av ? 'active' : ''}`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>

          {/* Nombre / Alias */}
          <div className="perfil-field-group">
            <label htmlFor="perfil-alias-input" className="perfil-label">
              Nombre o alias en la comunidad
            </label>
            <input
              id="perfil-alias-input"
              type="text"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              maxLength={24}
              required
              className="perfil-input"
              placeholder="Mínimo 3 caracteres"
            />
          </div>

          {/* Contraseña */}
          <div className="perfil-password-box">
            <span className="perfil-section-sub">Cambiar contraseña (opcional)</span>
            <div className="perfil-password-grid">
              <div className="perfil-field-group">
                <label htmlFor="perfil-current-pass" className="perfil-label-sm">
                  Contraseña actual
                </label>
                <input
                  id="perfil-current-pass"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="perfil-input"
                  placeholder="Tu clave actual"
                />
              </div>
              <div className="perfil-field-group">
                <label htmlFor="perfil-new-pass" className="perfil-label-sm">
                  Nueva contraseña
                </label>
                <input
                  id="perfil-new-pass"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="perfil-input"
                  placeholder="Mínimo 4 caracteres"
                />
              </div>
              <div className="perfil-field-group">
                <label htmlFor="perfil-confirm-pass" className="perfil-label-sm">
                  Confirmar nueva contraseña
                </label>
                <input
                  id="perfil-confirm-pass"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="perfil-input"
                  placeholder="Repite la nueva clave"
                />
              </div>
            </div>
          </div>

          {/* Actions: Save + Logout */}
          <div className="perfil-modal-footer">
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="btn-perfil-logout"
            >
              Cerrar sesión
            </button>

            <div className="perfil-footer-right">
              <button type="button" onClick={onClose} className="btn-perfil-cancel">
                Cancelar
              </button>
              <button type="submit" className="btn-perfil-save">
                Guardar cambios
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
