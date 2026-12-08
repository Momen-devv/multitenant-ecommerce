import { Input } from '@/dashboard/ui/input';

export function PriceAmount({
  name,
  label,
  required,
}: {
  name: string;
  label: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      <Input
        name={name}
        type="number"
        inputMode="numeric"
        min={1}
        max={2_000_000_000}
        step={1}
        required={required}
        placeholder="2900"
      />
    </label>
  );
}
