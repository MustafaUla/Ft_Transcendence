export function ForgotPassPage(): string {
  return `
    <div class="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] px-4">
      <div class="w-full max-w-md bg-[#0f172a] rounded-xl border border-purple-500/30 shadow-xl p-8 text-white font-mono">
        <h1 class="text-2xl font-bold text-purple-400 text-center mb-6">🔐 Forgot Password</h1>
        
        <form id="forgot-step1-form" class="space-y-4">
        <label class="block text-sm text-purple-300">Username or Email</label>
        <input
            type="text"
            id="userIdentifier"
            name="userIdentifier"
            required
            class = "w-full bg-[#1e1e2e] border border-purple-500/30 rounded px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="Enter your username or email"
        />
        <button type="submit" class="mt-4 w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-2 rounded transition">
            Send Code
        </button>
        </form>

        <form id="forgot-step2-form" class="space-y-4 hidden">
        <label class="block text-sm text-purple-300">Verification Code</label>
        <input
            type="text"
            id="verificationCode"
            name="verificationCode"
            required
            class="w-full bg-[#1e1e2e] border border-purple-500/30 rounded px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="Enter the code"
        />        
        <button type="submit" class="mt-4 w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-2 rounded transition">
        Verify & Continue
        </button>
        <div class="text-center text-sm text-purple-300 mt-4">
        Didn't receive a code?
        <a  id="resendCodeButton" class="text-pink-400 hover:underline font-semibold">Resend</a>
        </div>
        </form>

        <form id="reset-pass" class="space-y-4 hidden">
          <label class="block text-sm text-purple-300">Password</label>
          <input
              type="password"
              id="password1"
              name="password1"
              required
              class = "w-full bg-[#1e1e2e] border border-purple-500/30 rounded px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Enter password"
          />
          <label class="block text-sm text-purple-300">Password Rety</label>
            <input
                type="password"
                id="password2"
                name="password2"
                required
                class = "w-full bg-[#1e1e2e] border border-purple-500/30 rounded px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Enter password"
            />
          <button type="submit" class="mt-4 w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-2 rounded transition">
              Change Password
          </button>
        </form>

        <div class="text-center text-sm text-purple-300 mt-4">
          Remembered your password?
          <a href="#/login" class="text-pink-400 hover:underline font-semibold">Login</a>
        </div>
      </div>
    </div>
  `;
}
