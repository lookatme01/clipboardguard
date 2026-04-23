'use strict';

const ClipboardGuard = (() => {

  /**
   * Intercepts copy and cut events inside `scope`, replacing clipboard content
   * with `transform(selectedText)`. Returns a teardown function.
   *
   * Sets both text/plain and text/html so rich-paste targets (Word, Notion,
   * browsers) can't fall back to the original selection via the HTML format.
   *
   * @param {Element|Document} scope     - Element to scope the interception to
   * @param {Function}         transform - (selected: string) => string
   * @returns {Function} Call to remove the listeners
   */
  function enableCopyInterception(scope = document, transform) {
    function handler(e) {
      const selected = window.getSelection()?.toString() ?? '';
      if (!selected.trim()) return;

      const replacement = transform(selected);
      e.clipboardData.setData('text/plain', replacement);
      e.clipboardData.setData('text/html', replacement);
      e.preventDefault();
    }

    scope.addEventListener('copy', handler);
    scope.addEventListener('cut',  handler);
    return () => {
      scope.removeEventListener('copy', handler);
      scope.removeEventListener('cut',  handler);
    };
  }

  /**
   * Pre-built transforms for use with enableCopyInterception.
   */
  const transforms = {

    /** Scrambles interior letters of each word (first/last stay in place). */
    scramble(text) {
      return text.replace(/\b([a-zA-Z])([a-zA-Z]+)([a-zA-Z])\b/g, (_, first, mid, last) => {
        const letters = mid.split('');
        for (let i = letters.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [letters[i], letters[j]] = [letters[j], letters[i]];
        }
        return first + letters.join('') + last;
      });
    },

    /** Replaces clipboard content with a visible warning string. */
    warn(text) {
      return `[ClipboardGuard: ${text.length} characters were protected and not transferred.]`;
    },

    /** Clears the clipboard — nothing reaches iCloud Handoff. */
    wipe() {
      return '';
    },

    /** Reverses the entire selection character by character. */
    reverse(text) {
      return [...text].reverse().join('');
    },
  };

  return { enableCopyInterception, transforms };

})();
