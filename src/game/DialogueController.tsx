/**
 * Drives the typewriter and dialogue input inside the frame loop, where input
 * edges are reliable: E / Space / Left Click / Enter advance (or finish the
 * line), 1–3 pick a choice.
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { input } from '@/engine/input';
import { perf } from '@/engine/perf';
import { useDialogue } from './dialogue';
import { create } from 'zustand';

export const useTypewriter = create<{ shown: number }>()(() => ({ shown: 0 }));

const CHARS_PER_SEC = 48;

export function DialogueController() {
  const st = useRef({ node: '', shown: 0, startFrame: 0, wasOpen: false });
  useFrame((_, dt) => {
    const d = useDialogue.getState();
    const s = st.current;
    if (!d.script || !d.nodeId) {
      s.wasOpen = false;
      return;
    }
    if (!s.wasOpen) {
      s.wasOpen = true;
      s.startFrame = perf.frames;
    }
    const node = d.script.nodes.find((n) => n.id === d.nodeId)!;
    if (s.node !== node.id) {
      s.node = node.id;
      s.shown = 0;
    }
    const full = node.text.length;
    if (s.shown < full) {
      s.shown = Math.min(full, s.shown + dt * CHARS_PER_SEC);
      const v = Math.floor(s.shown);
      if (v !== useTypewriter.getState().shown) useTypewriter.setState({ shown: v });
    }
    if (perf.frames - s.startFrame < 2) return; // ignore the key press that opened it
    const advance = input.codePressed('KeyE') || input.codePressed('Space') || input.codePressed('Mouse0') || input.codePressed('Enter');
    if (advance) {
      if (s.shown < full) {
        s.shown = full;
        useTypewriter.setState({ shown: full });
      } else if (!node.choices?.length) {
        d.advance();
      }
    }
    if (s.shown >= full && node.choices?.length) {
      ['Digit1', 'Digit2', 'Digit3', 'Digit4'].forEach((code, i) => {
        if (input.codePressed(code) && i < node.choices!.length) d.choose(i);
      });
    }
  });
  return null;
}
