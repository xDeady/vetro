import React from 'react';
import { getEnabledWidgets } from './WidgetRegistry';
import { getInTabsContent } from './InTabsMode';
import SidebarMode from './SidebarMode';
import DashboardMode from './DashboardMode';
import TabAsWidgetMode from './TabAsWidgetMode';

function useRuntime(widgetPlatform, config, activeTab, onTabChange) {
  const { mode = 'intabs', enabled = [], layout = {} } = widgetPlatform;
  const widgets = getEnabledWidgets(enabled);

  const result = {
    sidebarElement: null,
    extraContent: null,
    dashboardContent: null,
    widgetContent: null,
  };

  if (widgets.length === 0) return result;

  switch (mode) {
    case 'sidebar':
      result.sidebarElement = (
        <SidebarMode
          widgets={widgets}
          config={config}
          activeTab={activeTab}
          onTabChange={onTabChange}
        />
      );
      break;

    case 'intabs':
      result.extraContent = getInTabsContent(widgets);
      break;

    case 'dashboard':
      result.dashboardContent = (
        <DashboardMode
          widgets={widgets}
          layout={layout}
          config={config}
          activeTab={activeTab}
          onTabChange={onTabChange}
        />
      );
      break;

    case 'tabaswidget':
      result.widgetContent = TabAsWidgetMode.getWidgetContent(activeTab, widgets);
      break;

    default:
      break;
  }

  return result;
}

// WidgetRuntime is used as a hooks-only module — no JSX rendered at top level.
const WidgetRuntime = { useRuntime };
export default WidgetRuntime;
