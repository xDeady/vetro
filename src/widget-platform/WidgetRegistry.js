const _registry = new Map();

export const registerWidget = (descriptor) => {
  if (!descriptor.id || !descriptor.Component) {
    throw new Error("Widget descriptor must have 'id' and 'Component'");
  }
  _registry.set(descriptor.id, descriptor);
};

export const getWidget = (id) => _registry.get(id) ?? null;

export const getAllWidgets = () => [..._registry.values()];

export const getEnabledWidgets = (enabledIds) =>
  enabledIds.flatMap((id) => {
    const w = _registry.get(id);
    return w ? [w] : [];
  });

// Only for tests — never call in production code
export const _clearRegistry = () => _registry.clear();
