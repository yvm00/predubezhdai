'use client';

import { useEffect } from 'react';
import { useCursorStore } from '@/src/store/useCursorStore';
import RingCursor from './RingCursor';
import InvertCursor from './InvertCursor.tsx';
import { useSectionStore } from '@/src/store/useSectionStore';

export default function CustomCursor() {
  const cursorSection = useSectionStore((state) => state.cursorSection);
  const mode = useCursorStore((state) => state.mode);
  const setMode = useCursorStore((state) => state.setMode);

  useEffect(() => {
    setMode(cursorSection === 'hero' ? 'ring' : 'invert');
  }, [cursorSection, setMode]);

  return mode === 'ring' ? <RingCursor /> : <InvertCursor />;
}
