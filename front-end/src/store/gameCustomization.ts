interface GameCustomization {
  paddle1Color: string;
  paddle2Color: string;
  ballColor: string;
  backgroundColor: string;
  renderMode: '2d' | '3d';
}

const DEFAULT_CUSTOMIZATION: GameCustomization = {
  paddle1Color: '#ffffff',
  paddle2Color: '#ffffff', 
  ballColor: '#ffffff',
  backgroundColor: '#000000',
  renderMode: '3d'
};

let currentCustomization: GameCustomization = { ...DEFAULT_CUSTOMIZATION };

const STORAGE_KEY = 'gameCustomization';

export function loadCustomization(): GameCustomization {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      currentCustomization = { ...DEFAULT_CUSTOMIZATION, ...parsed };
    }
  } catch (error) {
    console.error('Customization yüklenirken hata:', error);
    currentCustomization = { ...DEFAULT_CUSTOMIZATION };
  }
  return currentCustomization;
}

export function saveCustomization(customization: Partial<GameCustomization>): void {
  try {
    currentCustomization = { ...currentCustomization, ...customization };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentCustomization));
  } catch (error) {
    console.error('Customization kaydedilirken hata:', error);
  }
}

export function getCustomization(): GameCustomization {
  return { ...currentCustomization };
}

export function resetCustomization(): GameCustomization {
  currentCustomization = { ...DEFAULT_CUSTOMIZATION };
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Customization sıfırlanırken hata:', error);
  }
  return currentCustomization;
}

export function setPaddle1Color(color: string): void {
  saveCustomization({ paddle1Color: color });
}

export function setPaddle2Color(color: string): void {
  saveCustomization({ paddle2Color: color });
}

export function setBallColor(color: string): void {
  saveCustomization({ ballColor: color });
}

export function setBackgroundColor(color: string): void {
  saveCustomization({ backgroundColor: color });
}

export function setRenderMode(mode: '2d' | '3d'): void {
  saveCustomization({ renderMode: mode });
}

loadCustomization();
