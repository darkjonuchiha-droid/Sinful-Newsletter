import { RotateCw } from 'lucide-react';
import Notice from './Notice';
import Button from './Button';
import { errorMessage } from '../lib/api';

// A page's data failed to load: say why, offer to try again.
export default function LoadError({ error, onRetry, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`}>
      <Notice tone="critical">{errorMessage(error)}</Notice>
      {onRetry && <Button variant="secondary" icon={RotateCw} onClick={onRetry}>Try again</Button>}
    </div>
  );
}
