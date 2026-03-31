<script lang="ts">
  import Flashcard from './lib/Flashcard.svelte';

  const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
  let selectedLevel = '';
  let vocabList = [];
  let currentIndex = 0;
  let loading = false;
  let error = '';

  // Auth state (dummy for now if not hooked up)
  let token = localStorage.getItem('token') || '';
  let email = '';
  let password = '';
  let authMode: 'login' | 'register' | null = token ? null : 'login';

  async function authenticate() {
    loading = true;
    error = '';
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const res = await fetch(`http://localhost:3000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name: email.split('@')[0] })
      });
      if (!res.ok) throw new Error('Authentication failed. Check credentials.');
      const data = await res.json();
      token = data.access_token;
      localStorage.setItem('token', token);
      authMode = null;
    } catch (e: any) {
      error = e.message;
    } finally {
      loading = false;
    }
  }

  function logout() {
    token = '';
    localStorage.removeItem('token');
    authMode = 'login';
    selectedLevel = '';
  }

  async function loadVocab(level: string) {
    selectedLevel = level;
    loading = true;
    error = '';
    try {
      const res = await fetch(`http://localhost:3000/progress/review?level=${level}&take=20`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        if (res.status === 401) logout();
        throw new Error('Failed to load flashcards');
      }
      vocabList = await res.json();
      currentIndex = 0;
    } catch (e: any) {
      error = e.message;
    } finally {
      loading = false;
    }
  }

  async function handleProgress(status: 'known' | 'unknown') {
    const currentVocab = vocabList[currentIndex];
    
    // Save to backend without blocking UI
    fetch('http://localhost:3000/progress', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ vocabId: currentVocab.id, status })
    }).catch(console.error);

    // Provide visual feedback / move next
    if (currentIndex < vocabList.length - 1) {
      currentIndex++;
    } else {
      // Re-fetch next batch
      await loadVocab(selectedLevel);
    }
  }
</script>

<main class="min-h-screen pt-12 pb-24 px-4 font-sans selection:bg-indigo-100">
  <div class="max-w-md mx-auto relative">
    
    <!-- Header -->
    <header class="mb-10 text-center">
      <h1 class="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600 mb-2">JLPT Vocab</h1>
      <p class="text-gray-500 font-medium">Spaced Repetition Flashcards</p>
      {#if token}
        <button on:click={logout} class="absolute top-2 right-0 text-sm font-semibold text-gray-400 hover:text-red-500 transition-colors">Log out</button>
      {/if}
    </header>

    {#if authMode}
      <!-- Authentication View -->
      <div class="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 transform transition-all">
        <h2 class="text-2xl font-bold mb-6 text-gray-800 text-center">{authMode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
        {#if error}<p class="text-red-500 text-sm mb-4 text-center bg-red-50 p-3 rounded-lg">{error}</p>{/if}
        
        <form on:submit|preventDefault={authenticate} class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1" for="email">Email</label>
            <input id="email" bind:value={email} type="email" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition-all" required placeholder="you@example.com" />
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-600 mb-1" for="password">Password</label>
            <input id="password" bind:value={password} type="password" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition-all" required placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} class="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all mt-4 disabled:opacity-50 disabled:transform-none">
            {loading ? 'Processing...' : (authMode === 'login' ? 'Sign In' : 'Sign Up')}
          </button>
        </form>
        <p class="mt-6 text-center text-gray-500 font-medium">
          {authMode === 'login' ? "Don't have an account?" : "Already have an account?"}
          <button class="text-indigo-600 hover:text-indigo-800 font-bold ml-1 outline-none" on:click={() => authMode = authMode === 'login' ? 'register' : 'login'}>
            {authMode === 'login' ? 'Register' : 'Log in'}
          </button>
        </p>
      </div>
      
    {:else if !selectedLevel}
      <!-- Level Selection View -->
      <div class="text-center animate-fade-in">
        <h2 class="text-2xl font-bold text-gray-700 mb-8">Select your target level</h2>
        <div class="grid grid-cols-1 gap-4">
          {#each levels as level}
            <button 
              class="w-full py-5 px-6 bg-white border border-gray-200 shadow-sm rounded-2xl text-xl font-bold text-gray-800 hover:border-indigo-400 hover:shadow-md hover:bg-indigo-50 transition-all transform hover:-translate-y-1"
              on:click={() => loadVocab(level)}
            >
              JLPT {level}
            </button>
          {/each}
        </div>
      </div>
      
    {:else}
      <!-- Study View -->
      <div class="relative animate-fade-in">
        <button 
          class="mb-6 flex items-center text-indigo-600 font-semibold hover:text-indigo-800 transition-colors" 
          on:click={() => { selectedLevel = ''; vocabList = []; }}
        >
          <svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
          Back to Levels
        </button>

        {#if loading}
          <div class="flex justify-center items-center h-64">
             <div class="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          </div>
        {:else if error}
          <div class="bg-red-50 text-red-600 p-6 rounded-2xl text-center border border-red-100 shadow-sm">
            <p class="font-bold mb-2">Error loading flashcards</p>
            <p>{error}</p>
            <button class="mt-4 px-6 py-2 bg-red-100 text-red-700 rounded-lg font-semibold hover:bg-red-200" on:click={() => loadVocab(selectedLevel)}>Try Again</button>
          </div>
        {:else if vocabList.length > 0 && currentIndex < vocabList.length}
          
          <div class="mb-4 flex justify-between text-sm font-bold text-gray-500 px-2">
            <span>Level: {selectedLevel}</span>
            <span>Card {currentIndex + 1} of {vocabList.length}</span>
          </div>
          
          <!-- Keyed block ensures Flashcard remounts entirely per index to reset flip state -->
          {#key currentIndex}
            <Flashcard 
              item={vocabList[currentIndex]} 
              onKnow={() => handleProgress('known')} 
              onDontKnow={() => handleProgress('unknown')} 
            />
          {/key}
          
        {:else}
          <div class="bg-green-50 text-green-700 p-8 rounded-3xl text-center border border-green-100 shadow-sm">
            <h2 class="text-2xl font-bold mb-3">All Caught Up! 🎉</h2>
            <p class="mb-6 font-medium">You've finished your review session for {selectedLevel}.</p>
            <button class="w-full py-4 text-white font-bold text-lg bg-green-500 rounded-xl hover:bg-green-600 shadow-lg hover:shadow-xl transition-all" on:click={() => loadVocab(selectedLevel)}>Review Again</button>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</main>
