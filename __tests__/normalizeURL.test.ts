// ═══════════════════════════════════════════════════════════════════════════
// __tests__/normalizeURL.test.ts — Unit Tests for URL Normalizer
//
// TDD skill ke hissab se: pure logic test karo, mocks sirf boundaries pe.
// normalizeURL ek pure function hai — koi side effects nahi.
// TorqueGeckoModule NativeModules use karta hai, isliye mock karna padega
// (ye boundary mock hai — actual native code test nahi karte).
//
// Test pyramid: ye SMALL tests hain (single process, no I/O, milliseconds)
// Arrange-Act-Assert pattern follow kiya gaya hai.
//
// Run: npm test
// ═══════════════════════════════════════════════════════════════════════════

// ─── Mocks — Native module boundaries ────────────────────────────────────────
// TorqueGeckoModule native bridge pe depend karta hai — test mein available nahi
// Sirf boundary mock karo, business logic (normalizeURL) nahi
jest.mock('react-native', () => ({
  NativeModules: {
    TorqueGeckoModule: {
      initSession: jest.fn(),
      loadURL: jest.fn(),
      goBack: jest.fn(),
      goForward: jest.fn(),
      reload: jest.fn(),
      stopLoading: jest.fn(),
      getNavigationState: jest.fn(),
      destroySession: jest.fn(),
    },
  },
  NativeEventEmitter: jest.fn().mockImplementation(() => ({
    addListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
  })),
  Platform: { OS: 'android' },
}));

// normalizeURL sirf ek pure function hai — ye test karta hai wahi
import { normalizeURL } from '../src/hooks/useGeckoView';

// ─── Test Suite ───────────────────────────────────────────────────────────────

describe('normalizeURL', () => {

  // ── 1. Already valid URLs — unchanged rehne chahiye ──────────────────────

  describe('already valid URLs — https://', () => {
    it('returns https:// URL unchanged', () => {
      // Arrange
      const input = 'https://www.google.com';
      // Act
      const result = normalizeURL(input);
      // Assert
      expect(result).toBe('https://www.google.com');
    });

    it('returns http:// URL unchanged (user ne explicitly diya)', () => {
      const result = normalizeURL('http://insecure-site.com');
      expect(result).toBe('http://insecure-site.com');
    });

    it('returns https:// URL with path unchanged', () => {
      const result = normalizeURL('https://github.com/user/repo/issues');
      expect(result).toBe('https://github.com/user/repo/issues');
    });

    it('returns https:// URL with query params unchanged', () => {
      const result = normalizeURL('https://www.google.com/search?q=torque+browser');
      expect(result).toBe('https://www.google.com/search?q=torque+browser');
    });

    it('returns https:// URL with port unchanged', () => {
      const result = normalizeURL('https://localhost:3000/api');
      expect(result).toBe('https://localhost:3000/api');
    });
  });

  // ── 2. Special protocols — as-is return hone chahiye ─────────────────────

  describe('special browser protocols', () => {
    it('returns about:blank unchanged', () => {
      const result = normalizeURL('about:blank');
      expect(result).toBe('about:blank');
    });

    it('returns about:newtab unchanged', () => {
      const result = normalizeURL('about:newtab');
      expect(result).toBe('about:newtab');
    });

    it('returns file:// protocol unchanged', () => {
      const result = normalizeURL('file:///sdcard/document.html');
      expect(result).toBe('file:///sdcard/document.html');
    });
  });

  // ── 3. Domain-like inputs — https:// prefix lagna chahiye ────────────────

  describe('domain-like inputs get https:// prefix', () => {
    it('adds https:// to bare domain', () => {
      const result = normalizeURL('google.com');
      expect(result).toBe('https://google.com');
    });

    it('adds https:// to www subdomain', () => {
      const result = normalizeURL('www.mozilla.org');
      expect(result).toBe('https://www.mozilla.org');
    });

    it('adds https:// to subdomain.domain.tld', () => {
      const result = normalizeURL('docs.github.com');
      expect(result).toBe('https://docs.github.com');
    });

    it('adds https:// to domain with path', () => {
      const result = normalizeURL('github.com/torque-browser');
      expect(result).toBe('https://github.com/torque-browser');
    });

    it('adds https:// to domain with query string', () => {
      const result = normalizeURL('example.com?ref=torque');
      expect(result).toBe('https://example.com?ref=torque');
    });
  });

  // ── 4. Plain text — Google search URL banana chahiye ─────────────────────

  describe('plain text queries become Google searches', () => {
    it('converts plain text to Google search URL', () => {
      const result = normalizeURL('what is spidermonkey');
      expect(result).toContain('https://www.google.com/search?q=');
      // URL encoded hona chahiye
      expect(result).toContain('what%20is%20spidermonkey');
    });

    it('converts single word (non-domain) to Google search', () => {
      const result = normalizeURL('torque');
      // "torque" mein koi dot nahi, isliye search hona chahiye
      expect(result).toContain('https://www.google.com/search?q=');
      expect(result).toContain('torque');
    });

    it('encodes special characters in search query', () => {
      const result = normalizeURL('C++ programming tutorial');
      expect(result).toContain('https://www.google.com/search?q=');
      // + sign encode hona chahiye
      expect(result).toContain('C%2B%2B');
    });

    it('encodes ampersand in search query', () => {
      const result = normalizeURL('privacy & security tips');
      expect(result).toContain('https://www.google.com/search?q=');
      expect(result).toContain('%26');
    });
  });

  // ── 5. Edge cases — whitespace handling ──────────────────────────────────

  describe('whitespace handling', () => {
    it('trims leading and trailing spaces from domain', () => {
      const result = normalizeURL('  google.com  ');
      expect(result).toBe('https://google.com');
    });

    it('trims spaces from https:// URL', () => {
      const result = normalizeURL('  https://mozilla.org  ');
      expect(result).toBe('https://mozilla.org');
    });

    it('returns about:blank for empty string', () => {
      const result = normalizeURL('');
      expect(result).toBe('about:blank');
    });

    it('returns about:blank for whitespace-only input', () => {
      const result = normalizeURL('   ');
      expect(result).toBe('about:blank');
    });

    it('treats space-containing text as search query (not domain)', () => {
      // "some domain" — space hai, domain nahi hai
      const result = normalizeURL('some domain com');
      expect(result).toContain('https://www.google.com/search?q=');
    });
  });

  // ── 6. Security — HTTPS prefer karo ──────────────────────────────────────

  describe('HTTPS preference (security-first)', () => {
    it('prefers https over http for bare domains', () => {
      const result = normalizeURL('example.com');
      // https se shuru hona chahiye, http se nahi
      expect(result).toMatch(/^https:\/\//);
    });

    it('does not change user-specified http:// (respects intent)', () => {
      // Agar user ne explicitly http:// likha toh respect karo
      const result = normalizeURL('http://old-site.example.com');
      expect(result).toBe('http://old-site.example.com');
    });
  });

  // ── 7. Real-world inputs (integration-like checks) ───────────────────────

  describe('real-world SearchBar inputs', () => {
    it('handles Wikipedia correctly', () => {
      const result = normalizeURL('wikipedia.org');
      expect(result).toBe('https://wikipedia.org');
    });

    it('handles DuckDuckGo correctly', () => {
      const result = normalizeURL('duckduckgo.com');
      expect(result).toBe('https://duckduckgo.com');
    });

    it('handles multi-word search like a real user would type', () => {
      const result = normalizeURL('how to open source browser android');
      expect(result).toContain('google.com/search');
    });

    it('handles mixed case in domain (browsers are case-insensitive)', () => {
      // URL case-insensitive hoti hai usually, normalize karo
      const result = normalizeURL('GitHub.COM');
      // https add hona chahiye
      expect(result).toMatch(/^https:\/\//);
    });
  });
});
