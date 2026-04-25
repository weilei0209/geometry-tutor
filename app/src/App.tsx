import { useEffect, useState } from 'react';
import { Chalkboard } from './Chalkboard';
import { DEFAULT_TWEAKS, type Tweaks } from './theme';

const STORAGE_KEY = 'geometry-tutor-tweaks';

function loadTweaks(): Tweaks {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TWEAKS;
    const parsed = JSON.parse(raw) as Partial<Tweaks>;
    return { ...DEFAULT_TWEAKS, ...parsed };
  } catch {
    return DEFAULT_TWEAKS;
  }
}

export default function App() {
  const [tweaks, setTweaks] = useState<Tweaks>(loadTweaks);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tweaks));
    } catch {
      // ignore quota / private mode
    }
  }, [tweaks]);

  return <Chalkboard tweaks={tweaks} onTweaksChange={setTweaks} />;
}
