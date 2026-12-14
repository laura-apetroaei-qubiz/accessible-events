import { useState } from "react";
import type { NewEventInput } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { readFileAsDataUrl } from "@/lib/file";
import { validateNewEvent, type ValidationErrors } from "@/lib/validation";

interface AddEventModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: NewEventInput) => void;
}

const EMPTY_FORM: NewEventInput = {
  name: "",
  description: "",
  location: "",
  image: "",
  startDateTime: "",
  endDateTime: "",
  price: 0,
  maxPeople: 1,
};

const FIELD_ORDER = ["name", "image", "startDateTime", "endDateTime", "price", "maxPeople"] as const;

/**
 * Accessible add-event modal (WCAG 1.3.1 / 1.1.1).
 * - Date/time fields have associated labels (N2)
 * - File input has a label (N3)
 * - Preview image has alt text (N3)
 */
export function AddEventModal({ open, onClose, onCreate }: AddEventModalProps) {
  const [form, setForm] = useState<NewEventInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<ValidationErrors<NewEventInput>>({});

  const update = <K extends keyof NewEventInput>(
    key: K,
    value: NewEventInput[K],
  ) => {
    const next = { ...form, [key]: value };
    const validation = validateNewEvent(next);
    setForm(next);
    setErrors((current) => ({
      ...current,
      [key]: validation[key],
      ...(key === "startDateTime" && next.endDateTime
        ? { endDateTime: validation.endDateTime }
        : {}),
    }));
  };

  const handleImage = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) {
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setForm((current) => ({ ...current, image: dataUrl }));
      setErrors((current) => ({ ...current, image: undefined }));
    } catch (error) {
      setErrors((current) => ({
        ...current,
        image: error instanceof Error
          ? `Unable to read image: ${error.message}`
          : "Unable to read image. Please choose another file.",
      }));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateNewEvent(form);
    const invalidField = FIELD_ORDER.find((key) => validation[key]);
    if (invalidField) {
      setErrors((current) => ({ ...current, [invalidField]: validation[invalidField] }));
      const input = event.currentTarget.elements.namedItem(invalidField);
      if (input instanceof HTMLElement) input.focus();
      return;
    }
    onCreate(form);
    setForm(EMPTY_FORM);
    onClose();
  };

  return (
    <Modal open={open} title="Add event" onClose={onClose}>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField
          label="Event name"
          name="name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          error={errors.name}
        />

        {/* N3: file input with label + preview image with alt */}
        <div className="flex flex-col gap-1">
          <label htmlFor="event-image" className="text-sm font-medium text-slate-700">
            Image
          </label>
          <input
            id="event-image"
            name="image"
            type="file"
            accept="image/*"
            aria-invalid={!!errors.image}
            aria-describedby={errors.image ? "event-image-error" : undefined}
            onChange={(e) => handleImage(e.target.files)}
          />
          {form.image && (
            <img
              src={form.image}
              alt="Event image preview"
              className="mt-2 h-24 w-40 rounded object-cover"
            />
          )}
          <span
            id="event-image-error"
            className={errors.image ? "text-xs text-red-500" : "sr-only"}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {errors.image}
          </span>
        </div>

        {/* N2: date/time fields with proper label association */}
        <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Start date and time"
              name="startDateTime"
              type="datetime-local"
              value={form.startDateTime}
              onChange={(e) => update("startDateTime", e.target.value)}
              error={errors.startDateTime}
            />
            <TextField
              label="End date and time"
              name="endDateTime"
              type="datetime-local"
              value={form.endDateTime}
              onChange={(e) => update("endDateTime", e.target.value)}
              error={errors.endDateTime}
            />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Price (€)"
            name="price"
            type="number"
            min={0}
            value={form.price}
            onChange={(e) => update("price", Number(e.target.value))}
            error={errors.price}
          />
          <TextField
            label="Max people"
            name="maxPeople"
            type="number"
            min={1}
            value={form.maxPeople}
            onChange={(e) => update("maxPeople", Number(e.target.value))}
            error={errors.maxPeople}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Create event</Button>
        </div>
      </form>
    </Modal>
  );
}
