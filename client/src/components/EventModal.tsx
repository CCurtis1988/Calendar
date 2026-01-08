import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useCreateEvent } from "@/hooks/use-events";
import { format } from "date-fns";
import { Loader2, Plus, Calendar as CalendarIcon, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Date13 } from "@/utils/calendar13";

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date13 | null;
}

export function EventModal({ isOpen, onClose, selectedDate }: EventModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isAllDay, setIsAllDay] = useState(true);
  
  const { mutate, isPending } = useCreateEvent();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate) return;

    mutate({
      title,
      description,
      startDate: selectedDate.gregorianDate.toISOString(), // Send actual ISO time
      isAllDay,
    }, {
      onSuccess: () => {
        toast({
          title: "Event Created",
          description: `Added "${title}" to your calendar.`,
        });
        onClose();
        setTitle("");
        setDescription("");
      },
      onError: (err) => {
        toast({
          title: "Error",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  if (!selectedDate) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-md border-primary/20 shadow-2xl shadow-primary/10">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-primary text-center">
            New Chronicle Entry
          </DialogTitle>
          <DialogDescription className="text-center font-body text-lg text-muted-foreground italic">
            {selectedDate.monthName} {selectedDate.day}, {selectedDate.year}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
              <Plus className="w-4 h-4 text-accent" /> Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Meeting at Rivendell..."
              className="w-full px-4 py-3 rounded-lg bg-background/50 border border-input focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all font-body text-lg"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-accent" /> Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details about your journey..."
              rows={3}
              className="w-full px-4 py-3 rounded-lg bg-background/50 border border-input focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all font-body text-lg resize-none"
            />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border/50">
            <input
              type="checkbox"
              id="isAllDay"
              checked={isAllDay}
              onChange={(e) => setIsAllDay(e.target.checked)}
              className="w-5 h-5 rounded border-primary text-primary focus:ring-accent"
            />
            <label htmlFor="isAllDay" className="flex items-center gap-2 cursor-pointer select-none">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="font-semibold text-sm">All Day Event</span>
            </label>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 mr-2 text-muted-foreground hover:text-foreground transition-colors font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="
                px-6 py-2 rounded-lg font-display font-bold tracking-wide
                bg-primary text-primary-foreground
                shadow-lg shadow-primary/20
                hover:shadow-xl hover:bg-primary/90 hover:-translate-y-0.5
                disabled:opacity-50 disabled:transform-none
                transition-all duration-200
                flex items-center gap-2
              "
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Inscribe
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
