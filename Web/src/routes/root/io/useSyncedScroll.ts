import { useLayoutEffect, useRef } from "react";

export function useSyncedScroll(outputValue: string | undefined) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const outputRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const input = inputRef.current;
    const output = outputRef.current;
    if (!input || !output) {
      return;
    }

    // A result can arrive after the user has already scrolled the input.
    output.scrollTop = input.scrollTop;
    let inputTop = input.scrollTop;
    let outputTop = output.scrollTop;

    // Remember the actual positions so a shorter field reaching its limit
    // doesn't scroll the other field back when the browser fires its event.
    const onInputScroll = () => {
      if (input.scrollTop !== inputTop) {
        inputTop = input.scrollTop;
        output.scrollTop = inputTop;
        outputTop = output.scrollTop;
      }
    };

    const onOutputScroll = () => {
      if (output.scrollTop !== outputTop) {
        outputTop = output.scrollTop;
        input.scrollTop = outputTop;
        inputTop = input.scrollTop;
      }
    };

    input.addEventListener("scroll", onInputScroll);
    output.addEventListener("scroll", onOutputScroll);
    return () => {
      input.removeEventListener("scroll", onInputScroll);
      output.removeEventListener("scroll", onOutputScroll);
    };
  }, [outputValue]);

  return { inputRef, outputRef };
}
