import { forwardRef, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { AlertTriangle, Info, AlertCircle, CheckCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter } from './dialog';
import { Button } from './button';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  variant?: 'default' | 'destructive' | 'warning' | 'success';
  loading?: boolean;
}

const variantConfig = {
  default: { icon: Info, iconClass: 'text-blue-600 bg-blue-100' },
  destructive: { icon: AlertTriangle, iconClass: 'text-red-600 bg-red-100' },
  warning: { icon: AlertCircle, iconClass: 'text-amber-600 bg-amber-100' },
  success: { icon: CheckCircle, iconClass: 'text-emerald-600 bg-emerald-100' },
};

const ConfirmDialog = forwardRef<HTMLDivElement, ConfirmDialogProps>(
  ({ open, onOpenChange, title = 'Confirm', description, children, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, variant = 'default', loading }, ref) => {
    const Icon = variantConfig[variant].icon;

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent ref={ref} className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className={cn('rounded-full p-2', variantConfig[variant].iconClass)}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle>{title}</DialogTitle>
                {description && <DialogDescription>{description}</DialogDescription>}
              </div>
            </div>
          </DialogHeader>
          {children && <DialogBody>{children}</DialogBody>}
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              {cancelLabel}
            </Button>
            <Button
              variant={variant === 'destructive' ? 'destructive' : variant === 'success' ? 'success' : 'default'}
              onClick={onConfirm}
              loading={loading}
            >
              {confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }
);
ConfirmDialog.displayName = 'ConfirmDialog';

export { ConfirmDialog };
