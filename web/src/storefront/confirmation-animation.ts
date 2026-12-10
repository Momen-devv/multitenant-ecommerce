export function playConfirmation(element: HTMLElement | null) {
  if (
    !element?.animate ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;

  element.animate(
    [{ scale: '1' }, { scale: '1.14', offset: 0.4 }, { scale: '1' }],
    { duration: 250, easing: 'ease-out' },
  );
}
