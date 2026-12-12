module.exports = Ferdium => {
  // Headscale needs no page integration: the recipe only gives the service its
  // own name and icon. Ferdium still expects this module to export a function.
  return Ferdium;
};
