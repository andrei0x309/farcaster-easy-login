<script lang="ts">
  import { navigateTo } from '@/lib/extension-runtime';

  interface Props {
    isActive?: boolean;
  }

  let { isActive = false }: Props = $props();
</script>

<div id="tab-2" class="{`tab-pane ${isActive ? 'active' : ''}`} dark:text-gray-100 text-gray-800" style="font-size: 1rem; text-align: left;">
  <h2 class="mb-0 text-lg font-semibold text-gray-900 dark:text-white text-[1.05rem]">Source Code</h2>
  <p class="text-sm text-gray-600 dark:text-gray-400 px-4 mb-2">
    This extension allows you to log in to <a style="color: blueviolet;" onclick={() => { navigateTo('https://farcaster.xyz'); }} href="#link1">farcaster.xyz</a> without needing a mobile device, and using only your custody account imported into your EVM wallet of choice.
  </p>
  <p class="text-sm text-gray-600 dark:text-gray-400 px-4">
    This extension is open-source, and the source can be found on GitHub here:
    <a style="color: blueviolet;" onclick={() => { navigateTo('https://github.com'); }} href="#link2">Repo Link</a>
  </p>

  <h2 class="mb-0 mt-2 text-lg font-semibold text-gray-900 dark:text-white text-[1.05rem]">Farcaster-related Projects</h2>
  <ul class="px-2 max-w-md space-y-1 text-gray-500 list-inside dark:text-gray-400 text-left text-[0.9rem]">
    <li class="flex items-center">
      <p class="p-1 m-0">
        <b>Clear Wallet</b> - an open-source browser EVM wallet with Farcaster actions (if you have imported custody PK: login to farcaster.xyz, do SIWF, etc.):
        <a style="color: blueviolet;" onclick={() => { navigateTo('https://github.com'); }} href="#link3">GitHub Repo</a>
      </p>
    </li>
  </ul>
  <h2 class="mb-0 mt-2 text-lg font-semibold text-gray-900 dark:text-white text-[1.05rem]">All Projects</h2>
  <ul class="px-2 max-w-md space-y-1 text-gray-500 list-inside dark:text-gray-400 text-left text-[0.9rem]">
    <li class="flex items-center">
      <p class="p-1 m-0">
        <b>More projects</b> - you can check here a list of other interesting projects I made:
        <a style="color: blueviolet;" onclick={() => { navigateTo('https://flashsoft.eu'); }} href="#link6">Projects</a>
      </p>
    </li>
  </ul>
</div>
