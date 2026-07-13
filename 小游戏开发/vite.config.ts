import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { include: ['src/**/*.test.ts'], environment: 'jsdom', coverage: { provider: 'v8', include: ['src/vehicle/assists.ts', 'src/world/road.ts', 'src/challenges/ChallengeManager.ts', 'src/game/settings.ts'], thresholds: { lines: 80, functions: 80, statements: 80, branches: 70 } } },
})
