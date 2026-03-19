import { create } from 'zustand'

const saved = {
  language: localStorage.getItem('cr_language') || 'cpp',
  code: localStorage.getItem('cr_code') || '',
}

const useStore = create((set, get) => ({
  // editor state
  language: saved.language,
  code: saved.code,

  setLanguage: (language) => {localStorage.setItem('cr_language', language); set({ language })},
  setCode: (code) => {localStorage.setItem('cr_code', code); set({ code })},

  // problem state (populated by extension)
  problem: null,  // { name, url, group, timeLimit, memoryLimit }
  setProblem: (problem) => set({ problem }),

  // test cases
  testCases: [
    { id: 1, input: '', expected: '', received: null, status: 'idle' }
  ],
  addTestCase: () => set((state) => ({
    testCases: [
      ...state.testCases,
      { id: Date.now(), input: '', expected: '', received: null, status: 'idle' }
    ]
  })),
  removeTestCase: (id) => set((state) => ({
    testCases: state.testCases.filter((tc) => tc.id !== id)
  })),
  updateTestCase: (id, fields) => set((state) => ({
    testCases: state.testCases.map((tc) => tc.id === id ? { ...tc, ...fields } : tc)
  })),

  // execution state
  isRunning: false,
  setIsRunning: (isRunning) => set({ isRunning }),

  // timer
  timerSeconds: 0,
  timerRunning: false,
  setTimerRunning: (timerRunning) => set({ timerRunning }),
  tickTimer: () => set((state) => ({ timerSeconds: state.timerSeconds + 1 })),
  resetTimer: () => set({ timerSeconds: 0, timerRunning: false }),

  // active tab in left panel
  activeTab: 'cases',
  setActiveTab: (activeTab) => set({ activeTab }),

  user: null,
  setUser: (user) => set({ user }),
}))

export default useStore