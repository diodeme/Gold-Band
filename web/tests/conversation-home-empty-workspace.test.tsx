/** @vitest-environment jsdom */
import React, { act, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import i18n from 'i18next';
import '@/i18n';
import { ConversationComposer } from '@/components/conversation/ConversationComposer';
import { ConversationComposerDraftBoundary } from '@/components/conversation/ConversationComposerDraftBoundary';
import { useConversationComposerDraft } from '@/lib/conversation-composer-draft';
import { mockAgentRegistry } from '@/mockData';

vi.mock('@/components/git/GitBranchSelector', () => ({ GitBranchSelector: () => null }));
vi.mock('@/components/workspace/workspace-file-reference-bridge', () => ({
  useWorkspaceFileReferenceBridge: () => ({ register: () => () => {} }),
  useWorkspaceFileReferenceCommands: () => null,
  useWorkspaceFileReferencePresentation: () => ({ isDocked: false }),
  useComposerQuoteCommand: () => null,
}));

function SeedDraft() {
  const { setContent } = useConversationComposerDraft();
  useEffect(() => { setContent('First local conversation'); }, [setContent]);
  return null;
}

it('never submits the placeholder project when the local workspace list is empty', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const onSubmit = vi.fn().mockResolvedValue('workspace.not-found');
  const onAddWorkspace = vi.fn();
  const onRetryWorkspaceLoad = vi.fn();
  const registry = structuredClone(mockAgentRegistry);
  const agent = registry.agents[0];
  agent.configOptions = [];
  agent.modelBoundCatalogs = {};
  agent.supportedModels = [{ id: 'target', name: 'Target' }];
  const props: React.ComponentProps<typeof ConversationComposer> = {
    projectId: 'default', workspaceName: 'Default Workspace', workspaces: [],
    onAddWorkspace, onRetryWorkspaceLoad,
    runMode: { mode: 'direct', directConfig: { agentType: agent.agentType, modelId: 'target' } },
    agentRegistry: registry, workflowTemplates: null, profiles: [], busy: false,
    inlineContentMaxBytes: 10000, workLocation: 'main', onRunModeChange: vi.fn(),
    onLoadProfiles: async () => [], onSubmit, onOpenAgentManagement: vi.fn(),
    onOpenScheduledTasks: vi.fn(), onOpenRunModeSettings: vi.fn(), onWorkspaceChange: vi.fn(), onWorkLocationChange: vi.fn(),
  };
  try {
    const render = (overrides = {} as Partial<typeof props>) => act(async () => root.render(
      <ConversationComposerDraftBoundary><SeedDraft /><ConversationComposer {...props} {...overrides} /></ConversationComposerDraftBoundary>,
    ));
    const button = (key: string) => Array.from(host.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === i18n.t(key));
    await render();
    expect(host.querySelector('textarea')?.value).toBe('First local conversation');
    const send = button('acp.send');
    expect(send).toBeDefined();
    await act(async () => send!.click());
    expect(onSubmit).not.toHaveBeenCalled();
    expect(send?.disabled).toBe(true);
    expect(host.querySelector('textarea')?.value).toBe('First local conversation');
    await act(async () => button('conversation.sidebar.addWorkspace')!.click());
    expect(onAddWorkspace).toHaveBeenCalledTimes(1);

    await render({ workspaceLoadStatus: 'loading' });
    expect(host.textContent).toContain(i18n.t('conversation.sidebar.loadingWorkspaces'));
    expect(button('conversation.sidebar.addWorkspace')).toBeUndefined();
    expect(button('acp.send')?.disabled).toBe(true);

    await render({ workspaceLoadStatus: 'error' });
    await act(async () => button('conversation.sidebar.retryWorkspaces')!.click());
    expect(onRetryWorkspaceLoad).toHaveBeenCalledTimes(1);
    expect(button('acp.send')?.disabled).toBe(true);

    await render({
      workspaceLoadStatus: 'ready', projectId: 'local-project', workspaceName: 'Local project',
      workspaces: [{ projectId: 'local-project', name: 'Local project', workspacePath: '/fixture' }],
    });
    expect(host.querySelector('textarea')?.value).toBe('First local conversation');
    expect(button('acp.send')?.disabled).toBe(false);
    await act(async () => button('acp.send')!.click());
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      projectId: 'local-project', content: 'First local conversation',
    }), null, []);
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
