import React from 'react';
import { z } from 'zod';
import { FormBuilder } from '../../../components/ui/FormBuilder';
import type { FieldConfig } from '../../../components/ui/FormBuilder';
import { EventBus } from '../../../shared/EventBus';
import { useNotification } from '../../../providers/NotificationProvider';

const extensionSchema = z.object({
  rentalId: z.string().min(1, 'Rental ID is required'),
  reason: z.string().min(10, 'Please provide a detailed reason for the extension.'),
  requestedEndDate: z.string().min(1, 'Requested end date is required'),
});

type ExtensionFormValues = z.infer<typeof extensionSchema>;

interface RentalExtensionDialogProps {
  rentalId: string;
  currentEndDate: string;
  onClose: () => void;
}

export const RentalExtensionDialog: React.FC<RentalExtensionDialogProps> = ({ rentalId, currentEndDate, onClose }) => {
  const { notify } = useNotification();

  const fields: FieldConfig<ExtensionFormValues>[] = [
    {
      name: 'rentalId',
      label: 'Rental ID',
      type: 'text',
      readOnly: true
    },
    {
      name: 'requestedEndDate',
      label: 'Requested End Date',
      type: 'date',
      description: `Current end date is ${new Date(currentEndDate).toLocaleDateString()}`
    },
    {
      name: 'reason',
      label: 'Clinical Justification',
      type: 'textarea',
      placeholder: 'Why does the patient require this equipment for an extended period?'
    }
  ];

  const handleSubmit = async (data: ExtensionFormValues) => {
    // In a real app, this would call RentalService.extendRental(data)
    console.log('Submitting extension:', data);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Publish Audit Event
    EventBus.publish('RNT_EXTENDED', { 
      rentalId: data.rentalId,
      newEndDate: data.requestedEndDate,
      reason: data.reason
    });
    
    notify({
      type: 'success',
      title: 'Extension Requested',
      message: `A request to extend rental ${data.rentalId} has been submitted for approval.`
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card border border-border shadow-2xl rounded-xl w-full max-w-lg overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-muted/50">
          <h2 className="text-lg font-semibold">Request Rental Extension</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>
        <div className="p-6">
          <FormBuilder<ExtensionFormValues>
            schema={extensionSchema}
            fields={fields}
            onSubmit={handleSubmit}
            submitLabel="Submit Extension Request"
            defaultValues={{
              rentalId: rentalId,
              requestedEndDate: '',
              reason: ''
            }}
          />
        </div>
      </div>
    </div>
  );
};
