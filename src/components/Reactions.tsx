import type { Reaction, ReactionKind } from '../types';
import { ReactionIcon, reactionLabels } from './icons';
import styles from './Reactions.module.css';

interface ReactionsProps {
  reactions: Reaction[];
  onToggle: (kind: ReactionKind) => void;
}

export function Reactions({ reactions, onToggle }: ReactionsProps) {
  if (reactions.length === 0) {
    return null;
  }

  return (
    <div className={styles.row}>
      {reactions.map((reaction) => (
        <button
          key={reaction.kind}
          className={reaction.mine ? styles.chipMine : styles.chip}
          aria-pressed={reaction.mine}
          aria-label={`${reactionLabels[reaction.kind]}, ${reaction.count}`}
          onClick={() => onToggle(reaction.kind)}
        >
          <ReactionIcon kind={reaction.kind} />
          {reaction.count}
        </button>
      ))}
    </div>
  );
}
