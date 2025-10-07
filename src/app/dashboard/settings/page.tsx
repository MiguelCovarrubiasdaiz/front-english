'use client';

import { useState, useEffect } from 'react';
import { FiUser, FiMail, FiLock, FiTarget, FiSave, FiEdit3 } from 'react-icons/fi';
import { api } from '@/lib/api';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface UserProfile {
  name: string;
  email: string;
  weeklyGoalMinutes: number;
  proficiencyLevel: string;
  techStack: string;
  learningFocus: string;
}

interface PasswordChangeData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const proficiencyOptions = [
  { value: 'beginner', label: '🌱 Principiante' },
  { value: 'elementary', label: '📚 Básico' },
  { value: 'intermediate', label: '💪 Intermedio' },
  { value: 'upper_intermediate', label: '🎯 Intermedio Alto' },
  { value: 'advanced', label: '🚀 Avanzado' },
  { value: 'proficient', label: '⭐ Competente' }
];

const techStackOptions = [
  { value: 'frontend', label: 'Frontend (React, Vue, Angular)' },
  { value: 'backend', label: 'Backend (Node.js, Python, Java)' },
  { value: 'fullstack', label: 'Full Stack' },
  { value: 'mobile', label: 'Mobile (React Native, Flutter)' },
  { value: 'devops', label: 'DevOps/Cloud' },
  { value: 'data', label: 'Data Science/ML' },
  { value: 'qa', label: 'QA/Testing' },
  { value: 'other', label: 'Otro' }
];

const focusOptions = [
  { value: 'speaking', label: '🗣️ Conversación y Speaking' },
  { value: 'technical', label: '💻 Vocabulario Técnico' },
  { value: 'interviews', label: '💼 Entrevistas Técnicas' },
  { value: 'presentations', label: '📊 Presentaciones' },
  { value: 'writing', label: '✍️ Escritura Técnica' },
  { value: 'general', label: '🎯 Inglés General' }
];

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    weeklyGoalMinutes: 300,
    proficiencyLevel: 'intermediate',
    techStack: 'fullstack',
    learningFocus: 'speaking'
  });
  const [passwordData, setPasswordData] = useState<PasswordChangeData>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<'profile' | 'password' | 'preferences'>('profile');
  const [errors, setErrors] = useState<any>({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.auth.getProfile();
      if (response) {
        setProfile({
          name: response.name || '',
          email: response.email || '',
          weeklyGoalMinutes: response.weeklyGoalMinutes || 300,
          proficiencyLevel: response.proficiencyLevel || 'intermediate',
          techStack: response.techStack || 'fullstack',
          learningFocus: response.learningFocus || 'speaking'
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      setSaving(true);
      await api.auth.updateProfile(profile);
      alert('Perfil actualizado exitosamente');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        alert('Error al actualizar el perfil');
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setErrors({ confirmPassword: 'Las contraseñas no coinciden' });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setErrors({ newPassword: 'La contraseña debe tener al menos 6 caracteres' });
      return;
    }

    try {
      setSaving(true);
      await api.auth.changePassword(passwordData);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      alert('Contraseña cambiada exitosamente');
    } catch (error: any) {
      console.error('Error changing password:', error);
      if (error.response?.data?.message) {
        setErrors({ currentPassword: error.response.data.message });
      } else {
        alert('Error al cambiar la contraseña');
      }
    } finally {
      setSaving(false);
    }
  };

  const formatGoalTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="text-gray-600">Gestiona tu perfil y preferencias de aprendizaje</p>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveSection('profile')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeSection === 'profile'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FiUser className="inline mr-2 h-4 w-4" />
            Perfil
          </button>
          <button
            onClick={() => setActiveSection('preferences')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeSection === 'preferences'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FiTarget className="inline mr-2 h-4 w-4" />
            Preferencias
          </button>
          <button
            onClick={() => setActiveSection('password')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeSection === 'password'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FiLock className="inline mr-2 h-4 w-4" />
            Contraseña
          </button>
        </nav>
      </div>

      {/* Profile Section */}
      {activeSection === 'profile' && (
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center mb-6">
            <FiEdit3 className="h-5 w-5 text-gray-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Información Personal</h2>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nombre completo"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder="Tu nombre completo"
                error={errors.name}
                required
              />

              <Input
                label="Correo electrónico"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                placeholder="tu@email.com"
                error={errors.email}
                required
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <LoadingSpinner />
                    Guardando...
                  </>
                ) : (
                  <>
                    <FiSave className="mr-2 h-4 w-4" />
                    Guardar Cambios
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Preferences Section */}
      {activeSection === 'preferences' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center mb-6">
              <FiTarget className="h-5 w-5 text-gray-600 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Objetivos de Aprendizaje</h2>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meta semanal de estudio
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="60"
                    max="1200"
                    step="30"
                    value={profile.weeklyGoalMinutes}
                    onChange={(e) => setProfile({ ...profile, weeklyGoalMinutes: parseInt(e.target.value) })}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-medium text-gray-900 min-w-16">
                    {formatGoalTime(profile.weeklyGoalMinutes)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1h/semana</span>
                  <span>20h/semana</span>
                </div>
              </div>

              <Select
                label="Nivel de inglés actual"
                value={profile.proficiencyLevel}
                onChange={(e) => setProfile({ ...profile, proficiencyLevel: e.target.value })}
                options={proficiencyOptions}
              />

              <Select
                label="Stack tecnológico principal"
                value={profile.techStack}
                onChange={(e) => setProfile({ ...profile, techStack: e.target.value })}
                options={techStackOptions}
              />

              <Select
                label="Enfoque de aprendizaje"
                value={profile.learningFocus}
                onChange={(e) => setProfile({ ...profile, learningFocus: e.target.value })}
                options={focusOptions}
              />

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-blue-900 mb-2">💡 Recomendaciones personalizadas</h4>
                <div className="text-sm text-blue-800 space-y-1">
                  {profile.proficiencyLevel === 'beginner' && (
                    <p>• Enfócate en vocabulario básico y construcción de frases simples</p>
                  )}
                  {profile.proficiencyLevel === 'intermediate' && (
                    <p>• Practica conversaciones técnicas y mejora tu fluidez</p>
                  )}
                  {profile.proficiencyLevel === 'advanced' && (
                    <p>• Perfecciona tu comunicación en presentaciones y entrevistas</p>
                  )}
                  {profile.learningFocus === 'interviews' && (
                    <p>• Usa las plantillas de entrevistas técnicas frecuentemente</p>
                  )}
                  {profile.learningFocus === 'speaking' && (
                    <p>• Registra sesiones de práctica oral diariamente</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <LoadingSpinner />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <FiSave className="mr-2 h-4 w-4" />
                      Guardar Preferencias
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password Section */}
      {activeSection === 'password' && (
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center mb-6">
            <FiLock className="h-5 w-5 text-gray-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Cambiar Contraseña</h2>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <Input
              label="Contraseña actual"
              type="password"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
              placeholder="Tu contraseña actual"
              error={errors.currentPassword}
              required
            />

            <Input
              label="Nueva contraseña"
              type="password"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
              placeholder="Mínimo 6 caracteres"
              error={errors.newPassword}
              required
            />

            <Input
              label="Confirmar nueva contraseña"
              type="password"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
              placeholder="Repite la nueva contraseña"
              error={errors.confirmPassword}
              required
            />

            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-yellow-800 mb-2">🔒 Recomendaciones de seguridad</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Usa al menos 8 caracteres</li>
                <li>• Incluye mayúsculas, minúsculas y números</li>
                <li>• No reutilices contraseñas de otras cuentas</li>
                <li>• Considera usar un gestor de contraseñas</li>
              </ul>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <LoadingSpinner />
                    Cambiando...
                  </>
                ) : (
                  <>
                    <FiLock className="mr-2 h-4 w-4" />
                    Cambiar Contraseña
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}