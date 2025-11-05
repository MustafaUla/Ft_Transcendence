export function LoginPage(): string {
  return `
  <div class="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] px-4">
  <div class="w-full max-w-md bg-[#0f172a] rounded-xl border border-purple-500/30 shadow-2xl shadow-purple-700/30 p-8 text-white font-mono">
    <h1 class="text-3xl font-extrabold text-purple-400 tracking-wider text-center mb-2">PongZone Sign</h1>
    <p class="text-sm text-purple-200 text-center mb-6">Challenge friends. Dominate the table.</p>

    <form id="login-form" class="space-y-4">
      <div>
        <label for="username" class="block text-sm mb-1 text-purple-300">Username or Email</label>
        <input
          id="username"
          name="username"
          type="text"
          placeholder=""
          required
          class="w-full rounded bg-[#1e1e2e] border border-purple-500/30 px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>

      <div class="relative">
        <label for="password" class="block text-sm mb-1 text-purple-300">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          class="w-full rounded bg-[#1e1e2e] border border-purple-500/30 px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <button
          type="button"
          data-toggle="password"
          data-target-id="password"
          class="absolute right-3 top-10 text-purple-400 text-xs hover:underline"
        >
          Show
        </button>
      </div>

      <div class="flex items-center justify-between gap-4 mt-6">
        <!-- Normal Login -->
        <button type="submit" class="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-pink-500 hover:to-purple-500 transition-all duration-300 text-black font-bold py-3 rounded-md shadow-md shadow-pink-500/30 hover:shadow-lg hover:shadow-pink-400/40">
          Login
        </button>

        <!-- Google Sign Up -->
        <div id="google-login-button"></div>

      </div>

      <div class="text-center text-sm text-purple-300 mt-4">
        Don't have an account? 
        <a href="#/signup" class="text-pink-400 hover:underline font-semibold">Sign Up</a>
      </div>

      <div class="text-center text-sm text-purple-300 mt-4">
        <a href="#/forgotpassword" class="text-pink-400 hover:underline font-semibold">Forgot Password?</a>
      </div>

    </form>
  </div>
</div>
  `;
}
