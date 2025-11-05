export function SignUpPage(): string {
  return `
 <div class="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] px-4">
  <div class="w-full max-w-md bg-[#0f172a] rounded-xl border border-purple-500/30 shadow-2xl shadow-purple-700/30 p-8 text-white font-mono">
    <h1 class="text-3xl font-extrabold text-purple-400 tracking-wider text-center mb-2">PongZone Sign-Up</h1>
    <p class="text-sm text-purple-200 text-center mb-6">Challenge friends. Dominate the table.</p>

    <form id="signup-form" class="space-y-4">
      <div class="flex gap-6">
        <div class="w-1/2">
          <label for="name" class="block text-sm mb-1 text-purple-300">Name</label>
          <input id="name" name="name" type="text" required class="w-full rounded bg-[#1e1e2e] border border-purple-500/30 px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        </div>
        <div class="w-1/2">
          <label for="surname" class="block text-sm mb-1 text-purple-300">Surname</label>
          <input id="surname" name="surname" type="text" required class="w-full rounded bg-[#1e1e2e] border border-purple-500/30 px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        </div>
      </div>

      <div>
        <label for="username" class="block text-sm mb-1 text-purple-300">Username</label>
        <input id="username" name="username" type="username" required class="w-full rounded bg-[#1e1e2e] border border-purple-500/30 px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
      </div>

      <div>
        <label for="email" class="block text-sm mb-1 text-purple-300">Email</label>
        <input id="email" name="email" type="email" required class="w-full rounded bg-[#1e1e2e] border border-purple-500/30 px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
      </div>

      <div class="relative">
        <label for="password" class="block text-sm mb-1 text-purple-300">Password</label>
        <input id="password" name="password" type="password" required class="w-full rounded bg-[#1e1e2e] border border-purple-500/30 px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        <button type="button" data-toggle="password" data-target-id="password" class="absolute right-3 top-10 text-purple-400 text-xs hover:underline">Show</button>
      </div>

      <div class="relative">
        <label for="passwordretry" class="block text-sm mb-1 text-purple-300">Repeat Password</label>
        <input id="passwordretry" name="passwordretry" type="password" required class="w-full rounded bg-[#1e1e2e] border border-purple-500/30 px-4 py-3 text-sm text-white placeholder:text-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500"/>
        <button type="button" data-toggle="password" data-target-id="passwordretry" class="absolute right-3 top-10 text-purple-400 text-xs hover:underline">Show</button>
      </div>

      <div id="password-error" class="hidden mt-2 text-sm text-pink-400"></div>

      <div class="flex items-center justify-between gap-4 mt-6">
        <!-- Normal SignUp -->
        <button type="submit" class="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-pink-500 hover:to-purple-500 transition-all duration-300 text-black font-bold py-3 rounded-md shadow-md shadow-pink-500/30 hover:shadow-lg hover:shadow-pink-400/40">
          Sign Up
        </button>

        <!-- Google Sign Up -->
        <div id="google-login-button">
        </div>
      </div>

      <div class="text-center text-sm text-purple-300 mt-4">
        Do you have an account?
        <a href="#/login" class="text-pink-400 hover:underline font-semibold">Login</a>
      </div>
    </form>
  </div>
</div>
  `;
}
