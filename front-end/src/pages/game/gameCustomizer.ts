import { getCustomization, saveCustomization, resetCustomization, setRenderMode } from '../../store/gameCustomization'
import { t } from '../../pages/i18n';

export function createCustomizerPanel(): string {
  const customization = getCustomization();
  
  return `
    <div id="game-customizer" class="fixed top-4 right-4 bg-[#1e1e2e] rounded-xl border-2 border-purple-500/30 p-6 shadow-lg z-50 w-80">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-xl font-bold text-purple-300">🎨 ${t('customizer.title')}</h3>
        <button id="close-customizer" class="text-gray-400 hover:text-white transition">✕</button>
      </div>
      
      <div class="space-y-4">
        <div>
          <label class="block text-purple-200 text-sm font-bold mb-2">${t('customizer.leftPaddleColor')}</label>
          <div class="flex items-center space-x-3">
            <input type="color" id="paddle1-color" value="${customization.paddle1Color}" 
                   class="w-12 h-8 rounded border-2 border-purple-500/30 cursor-pointer">
            <span class="text-sm text-gray-300">${customization.paddle1Color}</span>
          </div>
        </div>

        <div>
          <label class="block text-purple-200 text-sm font-bold mb-2">${t('customizer.rightPaddleColor')}</label>
          <div class="flex items-center space-x-3">
            <input type="color" id="paddle2-color" value="${customization.paddle2Color}" 
                   class="w-12 h-8 rounded border-2 border-purple-500/30 cursor-pointer">
            <span class="text-sm text-gray-300">${customization.paddle2Color}</span>
          </div>
        </div>

        <div>
          <label class="block text-purple-200 text-sm font-bold mb-2">${t('customizer.ballColor')}</label>
          <div class="flex items-center space-x-3">
            <input type="color" id="ball-color" value="${customization.ballColor}" 
                   class="w-12 h-8 rounded border-2 border-purple-500/30 cursor-pointer">
            <span class="text-sm text-gray-300">${customization.ballColor}</span>
          </div>
        </div>

        <div>
          <label class="block text-purple-200 text-sm font-bold mb-2">${t('customizer.backgroundColor')}</label>
          <div class="flex items-center space-x-3">
            <input type="color" id="background-color" value="${customization.backgroundColor}" 
                   class="w-12 h-8 rounded border-2 border-purple-500/30 cursor-pointer">
            <span class="text-sm text-gray-300">${customization.backgroundColor}</span>
          </div>
        </div>
      </div>

      <div class="mt-6">
        <label class="block text-purple-200 text-sm font-bold mb-2">${t('customizer.presetThemes')}</label>
        <div class="grid grid-cols-3 gap-2">
          <button class="preset-theme bg-gradient-to-r from-blue-500 to-purple-500 h-8 rounded hover:scale-105 transition" 
                  data-theme="neon">
            ${t('customizer.themes.neon')}
          </button>
          <button class="preset-theme bg-gradient-to-r from-red-500 to-pink-500 h-8 rounded hover:scale-105 transition" 
                  data-theme="fire">
            ${t('customizer.themes.fire')}
          </button>
          <button class="preset-theme bg-gradient-to-r from-green-500 to-teal-500 h-8 rounded hover:scale-105 transition" 
                  data-theme="nature">
            ${t('customizer.themes.nature')}
          </button>
          <button class="preset-theme bg-gradient-to-r from-yellow-500 to-orange-500 h-8 rounded hover:scale-105 transition" 
                  data-theme="sunset">
            ${t('customizer.themes.sunset')}
          </button>
          <button class="preset-theme bg-gradient-to-r from-indigo-500 to-blue-500 h-8 rounded hover:scale-105 transition" 
                  data-theme="ocean">
            ${t('customizer.themes.ocean')}
          </button>
          <button class="preset-theme bg-gradient-to-r from-gray-500 to-gray-700 h-8 rounded hover:scale-105 transition" 
                  data-theme="classic">
            ${t('customizer.themes.classic')}
          </button>
        </div>
      </div>

      <div class="flex space-x-3 mt-6">
        <button id="reset-customization" class="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded transition">
          ${t('customizer.resetButton')}
        </button>
        <button id="apply-customization" class="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition">
          ${t('customizer.applyButton')}
        </button>
      </div>
    </div>
  `;
}

export function initCustomizer(): void {
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    
    if (target.id === 'close-customizer') {
      closeCustomizer();
    } else if (target.id === 'mode-2d') {
      setRenderMode('2d');
      updateModeButtons();
    } else if (target.id === 'mode-3d') {
      setRenderMode('3d');
      updateModeButtons();
    } else if (target.id === 'reset-customization') {
      resetCustomization();
      updateCustomizerValues();
    } else if (target.id === 'apply-customization') {
      applyCustomization();
    } else if (target.classList.contains('preset-theme')) {
      const theme = target.getAttribute('data-theme');
      if (theme) {
        applyPresetTheme(theme);
      }
    }
  });

  document.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    
    if (target.type === 'color') {
      const colorValue = target.value;
      const nextSibling = target.nextElementSibling;
      if (nextSibling) {
        nextSibling.textContent = colorValue;
      }
      
      switch (target.id) {
        case 'paddle1-color':
          saveCustomization({ paddle1Color: colorValue });
          break;
        case 'paddle2-color':
          saveCustomization({ paddle2Color: colorValue });
          break;
        case 'ball-color':
          saveCustomization({ ballColor: colorValue });
          break;
        case 'background-color':
          saveCustomization({ backgroundColor: colorValue });
          break;
      }
    }
  });
}

function updateModeButtons(): void {
  const customization = getCustomization();
  const mode2dBtn = document.getElementById('mode-2d');
  const mode3dBtn = document.getElementById('mode-3d');
  
  if (mode2dBtn && mode3dBtn) {
    if (customization.renderMode === '2d') {
      mode2dBtn.className = mode2dBtn.className.replace('text-gray-400 hover:text-white', 'bg-purple-600 text-white');
      mode3dBtn.className = mode3dBtn.className.replace('bg-purple-600 text-white', 'text-gray-400 hover:text-white');
    } else {
      mode3dBtn.className = mode3dBtn.className.replace('text-gray-400 hover:text-white', 'bg-purple-600 text-white');
      mode2dBtn.className = mode2dBtn.className.replace('bg-purple-600 text-white', 'text-gray-400 hover:text-white');
    }
  }
}

function updateCustomizerValues(): void {
  const customization = getCustomization();
  
  const paddle1Input = document.getElementById('paddle1-color') as HTMLInputElement;
  const paddle2Input = document.getElementById('paddle2-color') as HTMLInputElement;
  const ballInput = document.getElementById('ball-color') as HTMLInputElement;
  const backgroundInput = document.getElementById('background-color') as HTMLInputElement;
  
  if (paddle1Input) {
    paddle1Input.value = customization.paddle1Color;
    const span = paddle1Input.nextElementSibling;
    if (span) span.textContent = customization.paddle1Color;
  }
  
  if (paddle2Input) {
    paddle2Input.value = customization.paddle2Color;
    const span = paddle2Input.nextElementSibling;
    if (span) span.textContent = customization.paddle2Color;
  }
  
  if (ballInput) {
    ballInput.value = customization.ballColor;
    const span = ballInput.nextElementSibling;
    if (span) span.textContent = customization.ballColor;
  }
  
  if (backgroundInput) {
    backgroundInput.value = customization.backgroundColor;
    const span = backgroundInput.nextElementSibling;
    if (span) span.textContent = customization.backgroundColor;
  }
  
  updateModeButtons();
}

function applyPresetTheme(theme: string): void {
  const themes = {
    neon: {
      paddle1Color: '#00ffff',
      paddle2Color: '#ff00ff',
      ballColor: '#ffff00',
      backgroundColor: '#000033'
    },
    fire: {
      paddle1Color: '#ff4500',
      paddle2Color: '#ff6347',
      ballColor: '#ffff00',
      backgroundColor: '#8b0000'
    },
    nature: {
      paddle1Color: '#32cd32',
      paddle2Color: '#228b22',
      ballColor: '#ffff00',
      backgroundColor: '#006400'
    },
    sunset: {
      paddle1Color: '#ff8c00',
      paddle2Color: '#ff4500',
      ballColor: '#ffff00',
      backgroundColor: '#4b0082'
    },
    ocean: {
      paddle1Color: '#00bfff',
      paddle2Color: '#1e90ff',
      ballColor: '#ffffff',
      backgroundColor: '#000080'
    },
    classic: {
      paddle1Color: '#ffffff',
      paddle2Color: '#ffffff',
      ballColor: '#ffffff',
      backgroundColor: '#000000'
    }
  };
  
  const selectedTheme = themes[theme as keyof typeof themes];
  if (selectedTheme) {
    saveCustomization(selectedTheme);
    updateCustomizerValues();
  }
}

function applyCustomization(): void {
  const event = new CustomEvent('customizationChanged');
  window.dispatchEvent(event);
  
  const applyBtn = document.getElementById('apply-customization');
  if (applyBtn) {
    const originalText = applyBtn.textContent;
    applyBtn.textContent = '✓ Uygulandı';
    applyBtn.classList.add('bg-green-700');
    
    setTimeout(() => {
      applyBtn.textContent = originalText;
      applyBtn.classList.remove('bg-green-700');
    }, 1000);
  }
}

function closeCustomizer(): void {
  const customizer = document.getElementById('game-customizer');
  if (customizer) {
    customizer.remove();
  }
}

export function showCustomizer(): void {
  closeCustomizer();
  
  const customizerHTML = createCustomizerPanel();
  document.body.insertAdjacentHTML('beforeend', customizerHTML);
  
  initCustomizer();
}
