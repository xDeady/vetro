import React from 'react';
import { getEnabledWidgets, getAllWidgets, getWidget } from './WidgetRegistry';
import { getInTabsContent } from './InTabsMode';
import SidebarMode from './SidebarMode';
import DashboardMode from './DashboardMode';
import TabAsWidgetMode from './TabAsWidgetMode';
import PinnedPanel from './PinnedPanel';

function useRuntime(widgetPlatform, config, activeTab, onTabChange, onTogglePin) {
  const { mode = 'intabs', enabled = [], layout = {}, pinned = [] } = widgetPlatform;
  const widgets = getEnabledWidgets(enabled);
  // Pinned widgets resolve against the whole registry — pinning is its own opt-in
  const pinnedWidgets = pinned.flatMap(id => {
    const w = getWidget(id);
    return w ? [w] : [];
  });

  const result = {
    sidebarElement: null,
    extraContent: null,
    dashboardContent: null,
    widgetContent: null,
    pinnedContent: null,
  };

  if (pinnedWidgets.length > 0) {
    result.pinnedContent = (
      <PinnedPanel widgets={pinnedWidgets} onUnpin={onTogglePin} />
    );
  }

  // Tab-as-widget resolves against ALL registered widgets — assigning a widget
  // to a tab is itself the opt-in, the global enabled list doesn't apply.
  if (mode === 'tabaswidget') {
    result.widgetContent = TabAsWidgetMode.getWidgetContent(activeTab, getAllWidgets());
    return result;
  }

  // Dashboard always renders (its tab exists) — DashboardMode shows an empty
  // state when nothing is enabled yet.
  if (mode === 'dashboard') {
    result.dashboardContent = (
      <DashboardMode
        widgets={widgets}
        layout={layout}
        config={config}
        activeTab={activeTab}
        onTabChange={onTabChange}
      />
    );
    return result;
  }

  if (widgets.length === 0) return result;

  switch (mode) {
    case 'sidebar':
      result.sidebarElement = (
        <SidebarMode
          widgets={widgets}
          config={config}
          activeTab={activeTab}
          onTabChange={onTabChange}
          pinned={pinned}
          onTogglePin={onTogglePin}
        />
      );
      break;

    case 'intabs':
      result.extraContent = getInTabsContent(widgets, { pinned, onTogglePin });
      break;

    default:
      break;
  }

  return result;
}

// WidgetRuntime is used as a hooks-only module — no JSX rendered at top level.
const WidgetRuntime = { useRuntime };
export default WidgetRuntime;
