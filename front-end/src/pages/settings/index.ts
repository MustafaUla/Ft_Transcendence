import { Sidebar } from "../../components/sidebar.js";
import { Navbar } from "../../components/navbar.js";
import { t } from '../i18n';

const profileSection = () => {
  return `
    <div class="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700 h-full">
      <h2 class="text-3xl font-bold text-center text-purple-400 mb-8">👤 ${t('settings.profile.title')}</h2>
      <form id="profile-form" class="space-y-6">
        <div>
          <label for="name" class="block text-sm font-medium text-gray-300 mb-1">${t('settings.profile.name')}</label>
          <input
            id="name"
            type="text"
            placeholder="${t('settings.profile.name_placeholder')}"
            class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ease-in-out text-gray-100 placeholder-gray-400"
          />
        </div>

        <div>
          <label for="surname" class="block text-sm font-medium text-gray-300 mb-1">${t('settings.profile.surname')}</label>
          <input
            id="surname"
            type="text"
            placeholder="${t('settings.profile.surname_placeholder')}"
            class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ease-in-out text-gray-100 placeholder-gray-400"
          />
        </div>

        <div>
          <label for="username" class="block text-sm font-medium text-gray-300 mb-1">${t('settings.profile.username')}</label>
          <input
            id="username"
            type="text"
            placeholder="${t('settings.profile.username_placeholder')}"
            class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ease-in-out text-gray-100 placeholder-gray-400"
          />
        </div>

        <div>
          <label for="email" class="block text-sm font-medium text-gray-300 mb-1">${t('settings.profile.email')}</label>
          <input
            id="email"
            type="email"
            placeholder="${t('settings.profile.email_placeholder')}"
            class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ease-in-out text-gray-100 placeholder-gray-400"
          />
        </div>

        <button
          type="submit"
          class="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transform transition duration-300 ease-in-out hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
        >
          💾 ${t('settings.profile.saveButton')}
        </button>
      </form>
    </div>
  `;
};

const photoSection = () => {
  return `
    <div class="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700 h-full">
      <h3 class="text-3xl font-bold text-center text-pink-400 mb-8">📸 ${t('settings.photo.title')}</h3>
      <form id="photo-upload-form" enctype="multipart/form-data" class="space-y-6">
        <div class="flex flex-col items-center space-y-4">
          <label for="photo-input" class="cursor-pointer bg-gray-700 hover:bg-gray-600 text-gray-300 py-2 px-4 rounded-lg border border-gray-600 transition duration-200 ease-in-out">
            ${t('settings.photo.selectFile')}
            <input type="file" name="photo" id="photo-input" accept="image/*" class="hidden" />
          </label>
          <img id="imageLabel" class="w-36 h-36 rounded-full object-cover border-4 border-purple-500 shadow-md transition duration-300 ease-in-out hover:scale-105" src="" alt="${t('settings.photo.previewAlt')}"/>
        </div>
        <button
          type="submit"
          class="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transform transition duration-300 ease-in-out hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
        >
          ⏫ ${t('settings.photo.uploadButton')}
        </button>
      </form>
    </div>
  `;
};

const passwordSection = () => {
  return `
    <div class="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700 h-full">
      <h3 class="text-3xl font-bold text-center text-pink-400 mb-8">🔐 ${t('settings.password.title')}</h3>
      <form id="password-change-form" class="space-y-6">
        <div>
          <label for="oldPassword" class="block text-sm font-medium text-gray-300 mb-1">${t('settings.password.old')}</label>
          <input
            name="oldPassword"
            id="oldPassword"
            type="password"
            placeholder="${t('settings.password.old_placeholder')}"
            class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ease-in-out text-gray-100 placeholder-gray-400"
          />
        </div>
        <div>
          <label for="newPassword" class="block text-sm font-medium text-gray-300 mb-1">${t('settings.password.new')}</label>
          <input
            name="newPassword"
            id="newPassword"
            type="password"
            placeholder="${t('settings.password.new_placeholder')}"
            class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ease-in-out text-gray-100 placeholder-gray-400"
          />
        </div>
        <div>
          <label for="confirmPassword" class="block text-sm font-medium text-gray-300 mb-1">${t('settings.password.confirm')}</label>
          <input
            name="confirmPassword"
            id="confirmPassword"
            type="password"
            placeholder="${t('settings.password.confirm_placeholder')}"
            class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ease-in-out text-gray-100 placeholder-gray-400"
          />
        </div>
        <button
          type="submit"
          class="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transform transition duration-300 ease-in-out hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
        >
          ${t('settings.password.saveButton')}
        </button>
      </form>
    </div>
  `;
};

const twoFactorAuthSection = (is2FAEnabled: boolean) => {
  return `
    <div class="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700 h-full">
      <h3 class="text-3xl font-bold text-center text-green-400 mb-8">🔐 ${t('settings.twoFA.title')}</h3>
      <div id="2fa-section" class="space-y-6 text-center">
        
        <div id="2fa-status-info" class="mb-4">
          <p class="text-gray-300 text-lg">${t('settings.twoFA.status_loading')}</p>
        </div>

        <div id="2fa-enable-section" class="space-y-6 ${is2FAEnabled ? 'hidden' : ''}">
          <p class="text-gray-300 text-lg">${t('settings.twoFA.enable_desc')}</p>
          <button
            id="enable-2fa-btn"
            class="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transform transition duration-300 ease-in-out hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 w-full"
          >
            ${t('settings.twoFA.enableButton')}
          </button>
          <div id="qrcode" class="mt-6 flex justify-center hidden">
            </div>
          <input
            id="verify-2fa-code"
            type="text"
            placeholder="${t('settings.twoFA.verify_placeholder')}"
            class="bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out text-gray-100 placeholder-gray-400 px-4 py-2 w-full text-center tracking-widest hidden"
            maxlength="6"
          />
          <button
            id="verify-2fa-btn"
            class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transform transition duration-300 ease-in-out hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 w-full hidden"
          >
            ${t('settings.twoFA.verifyButton')}
          </button>
        </div>

        <div id="2fa-disable-section" class="space-y-6 ${is2FAEnabled ? '' : 'hidden'}">
          <p class="text-gray-300 text-lg">${t('settings.twoFA.disable_desc')}</p>
          <button
            id="disable-2fa-btn"
            class="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transform transition duration-300 ease-in-out hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 w-full"
          >
            ${t('settings.twoFA.disableButton')}
          </button>
          <input
            id="disable-2fa-code"
            type="text"
            placeholder="${t('settings.twoFA.disable_placeholder')}"
            class="bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition duration-200 ease-in-out text-gray-100 placeholder-gray-400 px-4 py-2 w-full text-center tracking-widest hidden"
            maxlength="6"
          />
          <button
            id="confirm-disable-2fa-btn"
            class="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transform transition duration-300 ease-in-out hover:scale-105 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-opacity-50 w-full hidden"
          >
            ${t('settings.twoFA.confirmDisableButton')}
          </button>
        </div>
      </div>
    </div>
  `;
};


export function SettingsPage(is2FAEnabled: boolean = false): string {
  return `
    <div class="flex h-screen w-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] text-white overflow-hidden">
      ${Sidebar()}
      <div class="flex-1 flex flex-col">
        ${Navbar()}

        <main class="flex-1 overflow-y-auto px-4 md:px-8 py-6 w-full custom-scrollbar">
          <div class="max-w-4xl mx-auto py-4">

            <h1 class="text-4xl font-extrabold text-white mb-8 text-center drop-shadow-lg">⚙️ ${t('settings.title')}</h1>

            <div class="flex mb-8 border-b border-gray-700 space-x-8 px-2" id="settings-tabs">
              <button class="tab-btn text-xl pb-3 border-b-4 border-pink-500 font-bold text-pink-300 hover:text-white transition duration-200" data-tab="profile">
                ${t('settings.tabs.profile')}
              </button>
            </div>

            <div id="tab-content-profile" class="tab-content space-y-10">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                  ${profileSection()}
                  ${photoSection()}
                  ${passwordSection()}
                  ${twoFactorAuthSection(is2FAEnabled)} </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  `;
}