<script lang="ts">
  export let item: { original: string; furigana: string; meaning: string };
  export let onKnow: () => void;
  export let onDontKnow: () => void;

  let flipped = false;

  function flip() {
    flipped = !flipped;
  }
</script>

<div class="flex flex-col items-center w-full max-w-sm mx-auto">
  <!-- Card Container with Perspective -->
  <div class="perspective-1000 w-full h-80 cursor-pointer" on:click={flip} role="button" tabindex="0" on:keydown={(e) => e.key === 'Enter' && flip()}>
    
    <!-- Inner Card with Rotation -->
    <div 
      class="relative w-full h-full duration-500 transform-style-3d {flipped ? 'rotate-y-180' : ''}"
    >
      <!-- Front (Original Word) -->
      <div 
        class="absolute w-full h-full bg-white rounded-2xl shadow-lg border border-gray-100 flex items-center justify-center p-8 backface-hidden"
      >
        <h2 class="text-6xl font-bold text-gray-800 text-center leading-tight">{item.original}</h2>
      </div>

      <!-- Back (Furigana & Meaning) -->
      <div 
        class="absolute w-full h-full bg-indigo-50 rounded-2xl shadow-lg border border-indigo-100 flex flex-col items-center justify-center p-8 backface-hidden rotate-y-180"
      >
        <p class="text-2xl text-indigo-500 mb-4 font-medium tracking-widest">{item.furigana}</p>
        <p class="text-3xl text-gray-800 font-bold text-center leading-relaxed">{item.meaning}</p>
      </div>
    </div>
  </div>

  <!-- Action Buttons (Only show when flipped) -->
  {#if flipped}
    <div class="flex gap-4 w-full mt-8 animate-fade-in">
      <button 
        class="flex-1 py-4 px-6 rounded-xl bg-red-100 text-red-600 font-bold text-lg border-2 border-red-200 hover:bg-red-200 hover:border-red-300 transition-colors shadow-sm"
        on:click|stopPropagation={onDontKnow}
      >
        ❌ Don't Know
      </button>
      <button 
        class="flex-1 py-4 px-6 rounded-xl bg-green-100 text-green-600 font-bold text-lg border-2 border-green-200 hover:bg-green-200 hover:border-green-300 transition-colors shadow-sm"
        on:click|stopPropagation={onKnow}
      >
        ✅ Know
      </button>
    </div>
  {:else}
    <div class="h-20 mt-8 w-full flex items-center justify-center text-gray-400">
      <p>Tap card to reveal meaning</p>
    </div>
  {/if}
</div>

<style>
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in {
    animation: fadeIn 0.3s ease-out forwards;
  }
</style>
