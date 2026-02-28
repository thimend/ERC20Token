import "./Spinner.css";

interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  label?: string;
}

export function Spinner({ size = "md", label }: SpinnerProps) {
  return (
    <span className={`spinner-wrapper spinner-${size}`} role="status" aria-label={label ?? "Carregando"}>
      <span className="spinner-ring" />
      {label && <span className="spinner-label">{label}</span>}
    </span>
  );
}
