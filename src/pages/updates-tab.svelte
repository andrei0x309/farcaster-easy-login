<script lang="ts">
  import { navigateTo } from '@/lib/extension-runtime';

  interface Props {
    isActive?: boolean;
  }

  let { isActive = false }: Props = $props();
</script>

<div id="tab-3" class="{`tab-pane ${isActive ? 'active' : ''}`} dark:text-gray-100 text-gray-800" style="font-size: 1rem; text-align: left;">
  <h2 class="mb-1 text-lg font-semibold text-gray-900 dark:text-white text-[1.05rem]">v1.0.4 — Auth Endpoint Fixed</h2>
  <p class="text-sm text-gray-600 dark:text-gray-400 px-3 mb-2">
    Farcaster deprecated the old <code class="text-purple-500">PUT /v2/auth</code> endpoint, which temporarily broke browser-wallet sign-in.
  </p>
  <ul class="px-4 max-w-md space-y-1.5 text-gray-600 dark:text-gray-400 list-disc list-inside text-[0.9rem] mb-3">
    <li>Migrated sign-in to the new <code class="text-purple-500">PUT /~api/v2/onboarding-state</code> endpoint.</li>
    <li>Added automatic compatibility for external FIDs (non-Warpcast created accounts) during web sign-in.</li>
  </ul>

  <p class="text-sm text-gray-600 dark:text-gray-400 px-3">
    If you spot any issues after a Farcaster update, please open an issue on
    <a
      style="color: blueviolet;"
      onclick={() => {
        navigateTo('https://github.com');
      }}
      href="#issues">GitHub Issues</a
    >.
  </p>
</div>