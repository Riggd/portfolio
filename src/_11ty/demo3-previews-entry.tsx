import React, { Component, useState, type ReactElement, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

import tokensCss from '../../talks/acme-talk/packages/acme/dist/tokens.css';
import foundationsCss from '../../talks/acme-talk/packages/acme/src/foundations.css';

import { TeamSettingsPage } from '../../talks/acme-talk/demos/3-adherence/corpus/files/01-settings-page';
import { BillingSummary } from '../../talks/acme-talk/demos/3-adherence/corpus/files/03-billing-summary';
import { SearchFilters } from '../../talks/acme-talk/demos/3-adherence/corpus/files/04-search-filters';
import { ProjectHeader } from '../../talks/acme-talk/demos/3-adherence/corpus/files/05-project-header';
import { InvoiceDetail } from '../../talks/acme-talk/demos/3-adherence/corpus/files/07-invoice-detail';
import { DraftEditor } from '../../talks/acme-talk/demos/3-adherence/corpus/files/08-draft-editor';
import { PricingHero } from '../../talks/acme-talk/demos/3-adherence/corpus/files/10-pricing-hero';
import { IntegrationStatus } from '../../talks/acme-talk/demos/3-adherence/corpus/files/11-integration-status';
import { ProjectArchive } from '../../talks/acme-talk/demos/3-adherence/corpus/files/12-project-archive';
import { StorageMeter } from '../../talks/acme-talk/demos/3-adherence/corpus/files/14-storage-meter';
import { UserProfile } from '../../talks/acme-talk/demos/3-adherence/corpus/files/15-user-profile';
import { PaymentForm } from '../../talks/acme-talk/demos/3-adherence/corpus/files/16-payment-error';
import { DashboardMetrics } from '../../talks/acme-talk/demos/3-adherence/corpus/files/17-dashboard-cards';
import { UploadStatus } from '../../talks/acme-talk/demos/3-adherence/corpus/files/19-upload-status';
import { SignupEmbed } from '../../talks/acme-talk/demos/3-adherence/corpus/files/21-embed-theme';
import { DangerZone } from '../../talks/acme-talk/demos/3-adherence/corpus/files/22-danger-zone';
import { SettingsSidebar } from '../../talks/acme-talk/demos/3-adherence/corpus/files/24-settings-sidebar';
import { CommentThread } from '../../talks/acme-talk/demos/3-adherence/corpus/files/25-comment-thread';
import { StatusPanel } from '../../talks/acme-talk/demos/3-adherence/corpus/files/26-status-panel';
import { AssigneePicker } from '../../talks/acme-talk/demos/3-adherence/corpus/files/28-assignee-picker';

const noop = () => {};
const asyncNoop = async () => {};

function SettingsSidebarPreview() {
  const [activeId, setActiveId] = useState('profile');
  return (
    <div
      style={{ maxWidth: 260 }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) {
          e.preventDefault();
        }
      }}
    >
      <SettingsSidebar activeId={activeId} onSelect={setActiveId} />
    </div>
  );
}

export const PREVIEW_REGISTRY: Record<string, () => ReactElement> = {
  '01-settings-page.tsx': () => <TeamSettingsPage />,
  '03-billing-summary.tsx': () => <BillingSummary />,
  '04-search-filters.tsx': () => <SearchFilters onSearch={noop} />,
  '05-project-header.tsx': () => (
    <ProjectHeader
      name="Acme Design System"
      owner="Priya Natarajan"
      updatedAgo="12 min ago"
      openIssues={14}
      onShare={noop}
      onNewIssue={noop}
    />
  ),
  '07-invoice-detail.tsx': () => <InvoiceDetail />,
  '08-draft-editor.tsx': () => <DraftEditor />,
  '10-pricing-hero.tsx': () => <PricingHero onStartTrial={noop} />,
  '11-integration-status.tsx': () => <IntegrationStatus />,
  '12-project-archive.tsx': () => <ProjectArchive projectName="Mobile App v2" onArchive={asyncNoop} />,
  '14-storage-meter.tsx': () => <StorageMeter usedGb={92} limitGb={100} onUpgrade={noop} />,
  '15-user-profile.tsx': () => (
    <UserProfile
      initial={{
        name: 'Priya Natarajan',
        title: 'Staff Designer',
        email: 'priya@example.com',
        timezone: 'America/Los_Angeles',
      }}
    />
  ),
  '16-payment-error.tsx': () => <PaymentForm declineReason="Insufficient funds." onRetry={noop} />,
  '17-dashboard-cards.tsx': () => <DashboardMetrics />,
  '19-upload-status.tsx': () => <UploadStatus onRetry={noop} />,
  '21-embed-theme.tsx': () => <SignupEmbed partnerName="Linear" onSubmit={noop} />,
  '22-danger-zone.tsx': () => <DangerZone projectName="Marketing Site" onTransfer={noop} onDelete={noop} />,
  '24-settings-sidebar.tsx': () => <SettingsSidebarPreview />,
  '25-comment-thread.tsx': () => (
    <CommentThread
      legacyLayout={true}
      comments={[
        {
          id: 'c1',
          author: 'Amara Okafor',
          postedAgo: '2 h ago',
          body: 'Updated the spacing tokens to match the latest spec.',
        },
        {
          id: 'c2',
          author: 'Jonas Weber',
          postedAgo: '18 min ago',
          body: 'Looks good — ready to merge once CI is green.',
        },
      ]}
    />
  ),
  '26-status-panel.tsx': () => <StatusPanel />,
  '28-assignee-picker.tsx': () => <AssigneePicker onSave={noop} />,
};

interface ErrorBoundaryProps {
  file: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

class PreviewErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          style={{
            padding: '12px 16px',
            borderRadius: '8px',
            border: '1px solid #ef4444',
            background: '#fef2f2',
            color: '#b91c1c',
            fontSize: '14px',
          }}
        >
          <strong>Preview failed for {this.props.file}:</strong> {this.state.error.message}
        </div>
      );
    }
    return this.props.children;
  }
}

const shadowCss = [
  tokensCss.replaceAll(':root', ':host'),
  foundationsCss.replace(/@import\s+['"][^'"]+['"];?\s*/g, '').replaceAll(':root', ':host'),
  `
:host {
  display: block;
  color-scheme: light;
}
:host([hidden]) {
  display: none !important;
}
:host([data-theme="dark"]) {
  color-scheme: dark;
  --color-text-primary: #f9fafb;
  --color-text-secondary: #9ca3af;
  --color-text-disabled: #4b5563;
  --color-text-inverse: #111827;
  --color-text-link: #60a5fa;
  --color-surface-default: #111827;
  --color-surface-subtle: #1f2937;
  --color-surface-tinted: #273549;
  --color-surface-inverse: #f9fafb;
  --color-border-default: #374151;
  --color-border-strong: #4b5563;
  --color-border-focus: #60a5fa;
  --color-action-primary-bg: #3b82f6;
  --color-action-primary-bg-hover: #2563eb;
  --color-action-primary-fg: #ffffff;
  --color-action-secondary-bg: #1f2937;
  --color-action-secondary-bg-hover: #374151;
  --color-action-secondary-fg: #f9fafb;
  --color-action-secondary-border: #4b5563;
  --color-action-destructive-bg: #ef4444;
  --color-action-destructive-bg-hover: #dc2626;
  --color-action-destructive-fg: #ffffff;
  --color-action-ghost-bg-hover: #374151;
  --color-action-ghost-fg: #93c5fd;
  --color-danger-fg: #fca5a5;
  --color-danger-bg: #450a0a;
  --color-danger-border: #ef4444;
  --color-feedback-success-fg: #86efac;
  --color-feedback-success-bg: #052e16;
  --color-feedback-success-border: #22c55e;
  --color-feedback-warning-fg: #fcd34d;
  --color-feedback-warning-bg: #451a03;
  --color-feedback-warning-border: #f59e0b;
  --color-brand-primary: #a78bfa;
  --color-brand-subtle: #2e1065;
  --color-brand-fg: #ddd6fe;
}
.preview-canvas {
  padding: 46px 20px 20px;
  background: var(--color-surface-default, #fff);
  color: var(--color-text-primary, #111);
  font-family: var(--font-family-sans, system-ui, sans-serif);
  font-size: var(--font-size-md, 16px);
  line-height: var(--font-line-height-normal, 1.5);
  box-sizing: border-box;
  overflow-x: auto;
}
.preview-canvas *,
.preview-canvas *::before,
.preview-canvas *::after {
  box-sizing: border-box;
}
`,
].join('\n');

const mountedShells = new WeakSet<HTMLElement>();

function mountPreview(shell: HTMLElement) {
  if (mountedShells.has(shell)) return;
  const file = shell.dataset.previewFile;
  if (!file) return;

  const renderComponent = PREVIEW_REGISTRY[file];
  if (!renderComponent) {
    shell.textContent = `No preview registered for ${file}.`;
    return;
  }

  mountedShells.add(shell);

  const shadowRoot = shell.shadowRoot ?? shell.attachShadow({ mode: 'open' });
  const styleEl = document.createElement('style');
  styleEl.textContent = shadowCss;

  const canvas = document.createElement('div');
  canvas.className = 'preview-canvas';

  shadowRoot.replaceChildren(styleEl, canvas);

  const root = createRoot(canvas);
  root.render(<PreviewErrorBoundary file={file}>{renderComponent()}</PreviewErrorBoundary>);
}

function initPreviews() {
  const cards = document.querySelectorAll<HTMLDetailsElement>('details.error-card');
  cards.forEach((card) => {
    const shell = card.querySelector<HTMLElement>('.preview-shell[data-preview-file]');
    if (!shell) return;

    if (card.open) {
      mountPreview(shell);
    }

    card.addEventListener('toggle', () => {
      if (card.open) {
        mountPreview(shell);
      }
    });
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPreviews, { once: true });
  } else {
    initPreviews();
  }
}
