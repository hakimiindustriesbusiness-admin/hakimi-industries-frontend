import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** Gold primary CTA for list pages (Create user, Create role, etc.). */
export function AdminListPrimaryAction({ className, children, ...props }: ButtonProps) {
  return (
    <Button className={cn("admin-list-primary-action", className)} variant="primary" {...props}>
      {children}
    </Button>
  );
}