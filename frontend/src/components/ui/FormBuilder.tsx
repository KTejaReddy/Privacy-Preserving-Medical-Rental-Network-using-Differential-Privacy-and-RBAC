import React from 'react';
import { useForm } from 'react-hook-form';
import type { DefaultValues, FieldValues, Path, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from './Button';

export interface FormField<T> {
  name: Path<T>;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea' | 'checkbox' | 'date';
  placeholder?: string;
  options?: { label: string; value: string | number }[];
  description?: string;
  readOnly?: boolean;
}

// Alias for backward compatibility
export type FieldConfig<T> = FormField<T>;

interface FormBuilderProps<T extends FieldValues> {
  schema: z.ZodType<T>;
  defaultValues?: DefaultValues<T>;
  fields: FormField<T>[];
  onSubmit: SubmitHandler<T>;
  submitText?: string;
  /** @deprecated use submitText */
  submitLabel?: string;
  isLoading?: boolean;
}

export function FormBuilder<T extends FieldValues>({
  schema,
  defaultValues,
  fields,
  onSubmit,
  submitText,
  submitLabel,
  isLoading
}: FormBuilderProps<T>) {
  const buttonLabel = submitText ?? submitLabel ?? 'Submit';

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        {fields.map((field) => (
          <div key={String(field.name)} className="flex flex-col space-y-1.5">
            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              {field.label}
            </label>
            {field.type === 'textarea' ? (
              <textarea
                {...register(field.name)}
                placeholder={field.placeholder}
                readOnly={field.readOnly}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
            ) : field.type === 'select' ? (
              <select
                {...register(field.name)}
                disabled={field.readOnly}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select...</option>
                {field.options?.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            ) : (
              <input
                type={field.type}
                {...register(field.name)}
                placeholder={field.placeholder}
                readOnly={field.readOnly}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 read-only:opacity-70 read-only:cursor-default"
              />
            )}
            {field.description && (
              <p className="text-[0.8rem] text-muted-foreground">{field.description}</p>
            )}
            {errors[field.name] && (
              <p className="text-[0.8rem] font-medium text-destructive">
                {errors[field.name]?.message as string}
              </p>
            )}
          </div>
        ))}
      </div>
      <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
        {isLoading ? "Loading..." : buttonLabel}
      </Button>
    </form>
  );
}
