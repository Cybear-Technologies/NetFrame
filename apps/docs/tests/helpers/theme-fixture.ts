// NetFrame — representative theme foundation fixture
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

/** Public markup only; also usable inside a narrow, locally themed container. */
export function themeFixture(prefix: string): string {
  return `<article class="nf-card nf-card-elevated">
    <header class="nf-card-header"><h2 class="nf-card-title">Account preferences and notification routing</h2></header>
    <div class="nf-card-body">
      <div class="nf-field">
        <label class="nf-label" for="${prefix}-name">Long account identifier and destination</label>
        <input class="nf-input" id="${prefix}-name" placeholder="Account identifier" value="account.example/long-identifier">
        <p class="nf-helper">Keep notification routing readable even inside a narrow dashboard column.</p>
      </div>
      <div class="nf-tabs">
        <div class="nf-tab-list" role="tablist" aria-label="Account views">
          <button class="nf-tab" role="tab" id="${prefix}-tab" aria-selected="true" aria-controls="${prefix}-panel">Preferences and notifications</button>
          <button class="nf-tab" role="tab" aria-selected="false" tabindex="-1">Activity</button>
        </div>
        <div class="nf-tab-panel" role="tabpanel" id="${prefix}-panel" aria-labelledby="${prefix}-tab">Current account settings.</div>
      </div>
      <div class="nf-alert nf-alert-success"><div class="nf-alert-content">Settings saved.</div></div>
      <div class="nf-toast nf-toast-warning" role="status">Review notification delivery.</div>
      <div class="nf-table-wrap" role="region" aria-label="Account summary" tabindex="0"><table class="nf-table"><thead><tr><th>Account</th></tr></thead><tbody><tr><td>Current account</td></tr></tbody></table></div>
    </div>
    <footer class="nf-card-footer">
      <button class="nf-button nf-button-primary">Save account preferences</button>
      <button class="nf-button nf-button-secondary">Review changes</button>
      <button class="nf-button nf-button-outline" disabled>Unavailable</button>
    </footer>
  </article>`;
}
