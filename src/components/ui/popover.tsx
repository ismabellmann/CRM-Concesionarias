"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface PopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export function Popover({ open, onOpenChange, children }: PopoverProps) {
  const childrenArray = React.Children.toArray(children);
  const trigger = childrenArray[0];
  const content = childrenArray[1];

  return (
    <div className="relative inline-block">
      <div onClick={() => onOpenChange(!open)}>
        {React.isValidElement(trigger)
          ? React.cloneElement(trigger as React.ReactElement<any>, {})
          : trigger}
      </div>
      {open && content}
    </div>
  );
}

export function PopoverContent({
  children,
  className,
  align = "start",
}: {
  children: React.ReactNode;
  className?: string;
  align?: "start" | "center" | "end";
}) {
  const alignClass = {
    start: "left-0",
    center: "left-1/2 -translate-x-1/2",
    end: "right-0",
  }[align];

  return (
    <div
      className={cn(
        "absolute z-50 mt-1 w-56 rounded-md border bg-white p-1 shadow-lg dark:border-gray-700 dark:bg-gray-dark",
        alignClass,
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PopoverTrigger({
  children,
  asChild,
}: {
  children: React.ReactNode;
  asChild?: boolean;
}) {
  return <>{children}</>;
}
