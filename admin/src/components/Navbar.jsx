export function CodeMark({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 40 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12.5 5.5L3.5 14L12.5 22.5M27.5 5.5L36.5 14L27.5 22.5M22.8 3.5L17.2 24.5"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
