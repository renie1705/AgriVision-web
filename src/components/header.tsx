import { Icons } from "@/components/icons";
import { ModeToggle } from "@/components/mode-toggle";

export function Header() {
  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="mx-auto max-w-7xl w-full px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <Icons.logo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-headline font-bold text-primary">
            AgriVision
            </h1>
        </div>
        <ModeToggle />
      </div>
    </header>
  );
}
