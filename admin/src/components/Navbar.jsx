export function CodeMark({ className = 'h-7 w-auto' }) {
  return (
    <img
      src="/logo.png"
      alt="PD Logo"
      className={`object-contain select-none ${className}`}
    />
  );
}
