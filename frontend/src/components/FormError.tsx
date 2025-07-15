import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

interface FormErrorProps {
  message?: string;
  className?: string;
}

const FormError = ({ message, className }: FormErrorProps) => {
  if (!message) {
    return null;
  }
  return (
    <p
      className={cn(
        "space-x-1.5 rounded-md bg-destructive py-2.5 px-4 text-sm font-medium text-white",
        className
      )}
    >
      <AlertTriangle className="inline size-3.5" />
      <span>{message}</span>
    </p>
  );
};

export default FormError;
