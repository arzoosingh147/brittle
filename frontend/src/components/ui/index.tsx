import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] disabled:pointer-events-none disabled:opacity-40 rounded-lg cursor-pointer";
    const variants = {
      primary:
        "bg-[#111111] text-white hover:bg-[#282828] active:bg-black shadow-sm border border-[#111111]",
      secondary:
        "bg-white text-[#111111] hover:bg-[#f4f1e8] active:bg-[#eae6dc] border border-[#dcd8cc] shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
      outline:
        "border border-[#dcd8cc] bg-transparent hover:bg-white text-[#111111]",
      danger:
        "bg-[#e11d48] text-white hover:bg-[#be123c] shadow-sm",
      ghost:
        "hover:bg-[#efece4] text-[#555555] hover:text-[#111111]",
    };
    const sizes = {
      sm: "h-8 px-3 text-xs gap-1.5",
      md: "h-9 px-4 text-sm gap-2",
      lg: "h-10 px-6 text-base gap-2.5",
    };

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#e5e2d9] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  className,
  variant = "default",
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: "default" | "outline" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-transparent",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export { ConfirmDialog } from "./ConfirmDialog";
export { Toast, type ToastMessage } from "./Toast";


