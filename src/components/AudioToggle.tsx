import { Volume2, VolumeX } from 'lucide-react';

type Props = {
  muted: boolean;
  onToggle: () => void;
};

export default function AudioToggle({ muted, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
      title={muted ? 'Nyalakan suara' : 'Bisukan suara'}
      className="group fixed bottom-6 right-6 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-bone/15 bg-obsidian/60 text-ash backdrop-blur-sm transition-all duration-300 hover:border-bone/40 hover:text-bone"
    >
      {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
    </button>
  );
}
