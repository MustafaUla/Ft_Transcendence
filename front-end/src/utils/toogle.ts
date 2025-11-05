export function togglePassword(id: string, button: HTMLButtonElement): void {
  const input = document.getElementById(id) as HTMLInputElement | null;
  if (!input) return;

  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  button.textContent = isPassword ? 'Hide' : 'Show';
}