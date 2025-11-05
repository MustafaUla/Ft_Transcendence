import { snackbar } from "./snackbar";
interface ModalButton {
  text: string;
  className?: string;
  onClick: (modal: HTMLDivElement) => void;
  isPrimary?: boolean;
}

interface ModalOptions {
  title: string;
  content: string;
  buttons?: ModalButton[];
  onClose?: () => void;
}

const modalContainer = document.getElementById("global-modal-container") as HTMLDivElement;
const modalTitle = document.getElementById("modal-title") as HTMLHeadingElement;
const modalContent = document.getElementById("modal-content") as HTMLDivElement;
const modalButtons = document.getElementById("modal-buttons") as HTMLDivElement;
const modalInner = modalContainer?.children[0] as HTMLDivElement;

let currentOnCloseCallback: (() => void) | null = null;

export function showModal(options: ModalOptions): void {
  if (!modalContainer || !modalTitle || !modalContent || !modalButtons || !modalInner) {
    console.error("Modal elementleri bulunamadı. Modal gösterilemiyor.");
    snackbar.error("Uygulama hatası: Modal yüklenemedi.");
    return;
  }

  modalTitle.textContent = options.title;
  modalContent.innerHTML = options.content;

  modalButtons.innerHTML = ''; 

  if (options.buttons && options.buttons.length > 0) {
    options.buttons.forEach((buttonOptions) => {
      const btn = document.createElement('button');
      btn.textContent = buttonOptions.text;
      
      const defaultClasses = "font-semibold py-2 px-4 rounded-lg transition duration-200";
      const primaryClasses = "bg-purple-600 hover:bg-purple-700 text-white shadow-md";
      const secondaryClasses = "bg-gray-600 hover:bg-gray-700 text-white";

      btn.className = `${defaultClasses} ${buttonOptions.isPrimary ? primaryClasses : secondaryClasses} ${buttonOptions.className || ''}`.trim();

      btn.addEventListener('click', () => {
        buttonOptions.onClick(modalContainer);
        hideModal();
      });
      modalButtons.appendChild(btn);
    });
  } else {
    const closeBtn = document.createElement('button');
    closeBtn.textContent = 'Kapat';
    closeBtn.className = "bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200";
    closeBtn.addEventListener('click', hideModal);
    modalButtons.appendChild(closeBtn);
  }

  currentOnCloseCallback = options.onClose || null;

  modalContainer.classList.remove('hidden');
  requestAnimationFrame(() => {
    modalContainer.classList.remove('opacity-0');
    modalInner.classList.remove('scale-95', 'opacity-0');
    modalInner.classList.add('scale-100', 'opacity-100');
  });

  modalContainer.addEventListener('click', handleOutsideClick);
}

export function hideModal(): void {
  if (!modalContainer || !modalInner) return;

  modalInner.classList.remove('scale-100', 'opacity-100');
  modalInner.classList.add('scale-95', 'opacity-0');
  modalContainer.classList.add('opacity-0');

  setTimeout(() => {
    modalContainer.classList.add('hidden');
    modalContainer.removeEventListener('click', handleOutsideClick);

    if (currentOnCloseCallback) {
      currentOnCloseCallback();
      currentOnCloseCallback = null;
    }
  }, 300);
}

function handleOutsideClick(event: MouseEvent): void {
  if (event.target === modalContainer) {
    hideModal();
  }
}

export const modal = {
  alert: (title: string, message: string, onClose?: () => void) => {
    showModal({
      title: title,
      content: message,
      buttons: [{
        text: 'Tamam',
        isPrimary: true,
        onClick: () => {}
      }],
      onClose: onClose
    });
  },
  confirm: (title: string, message: string, onConfirm: () => void, onCancel?: () => void) => {
    showModal({
      title: title,
      content: message,
      buttons: [
        {
          text: 'İptal',
          className: "bg-gray-600 hover:bg-gray-700",
          onClick: () => { if (onCancel) onCancel(); }
        },
        {
          text: 'Onayla',
          isPrimary: true,
          onClick: () => { onConfirm(); }
        }
      ]
    });
  },
  prompt: (title: string, message: string, onPrompt: (value: string) => void, onCancel?: () => void, inputType: string = "text") => {
    const contentHtml = `
      <p class="text-gray-300 text-sm mb-4 text-center">${message}</p>
      <input
        id="modal-prompt-input"
        type="${inputType}"
        placeholder=""
        class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200 ease-in-out text-gray-100 placeholder-gray-400 mb-4"
      />
    `;
    showModal({
      title: title,
      content: contentHtml,
      buttons: [
        {
          text: 'İptal',
          className: "bg-gray-600 hover:bg-gray-700",
          onClick: () => { if (onCancel) onCancel(); }
        },
        {
          text: 'Gönder',
          isPrimary: true,
          onClick: (modalElement) => {
            const input = document.getElementById('modal-prompt-input') as HTMLInputElement;
            if (input && input.value) {
              onPrompt(input.value);
            } else {
              snackbar.warning("Lütfen bir değer girin.");
              modalElement.classList.remove('hidden');
              requestAnimationFrame(() => {
                modalElement.classList.remove('opacity-0');
                (modalElement.children[0] as HTMLElement).classList.remove('scale-95', 'opacity-0');
                (modalElement.children[0] as HTMLElement).classList.add('scale-100', 'opacity-100');
              });
            }
          }
        }
      ]
    });
  }
};