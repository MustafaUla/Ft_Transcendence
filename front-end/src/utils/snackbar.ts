export type SnackbarType = 'success' | 'error' | 'info' | 'warning';

interface SnackbarOptions {
  duration?: number;
  autoHide?: boolean;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

const snackbarQueue: { message: string; type: SnackbarType; options: SnackbarOptions }[] = [];
let isShowingSnackbar = false;

const typeClassMap = {
  success: 'bg-green-600',
  error: 'bg-red-600',
  info: 'bg-blue-600',
  warning: 'bg-yellow-600',
};

const positionClassMap = {
  'bottom-right': 'bottom-6 right-6 items-end',
  'bottom-left': 'bottom-6 left-6 items-start',
  'top-right': 'top-6 right-6 items-end',
  'top-left': 'top-6 left-6 items-start',
};

function _showSingleSnackbar(message: string, type: SnackbarType, options: SnackbarOptions) {
  isShowingSnackbar = true;

  let container = document.getElementById('snackbar-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'snackbar-container';
    document.body.appendChild(container);
  }

  const currentPositionClass = positionClassMap[options.position || 'bottom-right'];
  Object.values(positionClassMap).forEach(cls => container!.classList.remove(...cls.split(' ')));
  container.className = `
    fixed z-50 flex flex-col gap-2
    ${currentPositionClass}
  `.trim();

  const snackbar = document.createElement('div');
  snackbar.textContent = message;

  const colorClass = typeClassMap[type];

  snackbar.className = `
    opacity-0 translate-y-2
    px-4 py-3 rounded-lg shadow-lg text-sm text-white
    ${colorClass}
    transition-all duration-300 ease-out transform
    min-w-[250px] max-w-sm break-words
  `.trim();

  container.appendChild(snackbar);

  requestAnimationFrame(() => {
    snackbar.classList.remove('opacity-0', 'translate-y-2');
    snackbar.classList.add('opacity-100', 'translate-y-0');
  });

  if (options.autoHide !== false) {
    setTimeout(() => {
      snackbar.classList.remove('opacity-100', 'translate-y-0');
      snackbar.classList.add('opacity-0', 'translate-y-2');

      setTimeout(() => {
        snackbar.remove();
        isShowingSnackbar = false;
        _processQueue();
      }, 300);
    }, options.duration || 3000);
  } else {
    isShowingSnackbar = false;
    _processQueue();
  }
}

function _processQueue() {
  if (snackbarQueue.length > 0 && !isShowingSnackbar) {
    const nextSnackbar = snackbarQueue.shift();
    if (nextSnackbar) {
      _showSingleSnackbar(nextSnackbar.message, nextSnackbar.type, nextSnackbar.options);
    }
  }
}

export function showSnackbar(
  message: string,
  type: SnackbarType = 'info',
  options: SnackbarOptions = {}
) {
  snackbarQueue.push({ message, type, options });
  _processQueue();
}

export const snackbar = {
  success: (message: string, options?: SnackbarOptions) => showSnackbar(message, 'success', options),
  error: (message: string, options?: SnackbarOptions) => showSnackbar(message, 'error', options),
  info: (message: string, options?: SnackbarOptions) => showSnackbar(message, 'info', options),
  warning: (message: string, options?: SnackbarOptions) => showSnackbar(message, 'warning', options),
};