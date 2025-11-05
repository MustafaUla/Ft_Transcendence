export function TwoFaPage(): string {
  return `
    <div id="twofa-login-screen" class="h-screen w-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] text-white flex items-center justify-center">
  <div class="bg-[#1e1e2e] p-8 rounded-2xl shadow-lg w-full max-w-sm border border-green-500/20">
    <h2 class="text-2xl font-bold mb-4 text-center text-green-400">🔐 2FA Verification</h2>
    <p class="text-sm text-purple-200 text-center mb-6">Enter the 6-digit code from your authenticator app.</p>

    <input
      id="code-input"
      type="text"
      maxlength="6"
      pattern="[0-9]*"
      inputmode="numeric"
      placeholder="••••••"
      class="w-full text-center tracking-widest text-2xl bg-gray-800 text-white py-3 px-4 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-green-400"
    />

    <button
      id="verify-2fa-login-btn"
      class="w-full bg-green-600 hover:bg-green-700 py-2 px-4 rounded-lg font-semibold transition text-white"
    >
      ✅ Verify
    </button>

    <p id="twofa-error" class="text-red-400 text-sm mt-4 hidden text-center">Invalid code. Please try again.</p>
  </div>
</div>
`    
}