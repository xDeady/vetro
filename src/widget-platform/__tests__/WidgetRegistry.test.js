import { describe, it, expect, beforeEach } from 'vitest';
import {
  registerWidget,
  getWidget,
  getAllWidgets,
  getEnabledWidgets,
  _clearRegistry,
} from '../WidgetRegistry';

const mockWidget = (id) => ({
  id,
  name: `Widget ${id}`,
  icon: 'Box',
  supportedModes: ['intabs', 'sidebar', 'dashboard', 'tabaswidget'],
  defaultSize: { w: 1, h: 1 },
  Component: () => null,
  storageKey: `widget_${id}`,
  defaultState: {},
});

beforeEach(() => _clearRegistry());

describe('registerWidget', () => {
  it('registers a widget by id', () => {
    registerWidget(mockWidget('todo'));
    expect(getWidget('todo')).toBeDefined();
  });

  it('throws if id is missing', () => {
    expect(() => registerWidget({ Component: () => null })).toThrow();
  });

  it('throws if Component is missing', () => {
    expect(() => registerWidget({ id: 'x' })).toThrow();
  });
});

describe('getWidget', () => {
  it('returns null for unknown id', () => {
    expect(getWidget('nope')).toBeNull();
  });
});

describe('getAllWidgets', () => {
  it('returns all registered widgets', () => {
    registerWidget(mockWidget('a'));
    registerWidget(mockWidget('b'));
    expect(getAllWidgets()).toHaveLength(2);
  });
});

describe('getEnabledWidgets', () => {
  it('returns only registered widgets matching the enabled list', () => {
    registerWidget(mockWidget('todo'));
    registerWidget(mockWidget('notes'));
    const result = getEnabledWidgets(['todo', 'unknown', 'notes']);
    expect(result.map((w) => w.id)).toEqual(['todo', 'notes']);
  });

  it('preserves enabled list order', () => {
    registerWidget(mockWidget('a'));
    registerWidget(mockWidget('b'));
    expect(getEnabledWidgets(['b', 'a']).map((w) => w.id)).toEqual(['b', 'a']);
  });
});
